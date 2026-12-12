import { WAKTU } from '../data/menu'

const URUT = ['sarapan', 'siang', 'camilan', 'malam']

// Pantangan efektif: vegetarian otomatis menghindari daging & seafood
export function pantanganEfektif(profil) {
  const p = new Set(profil?.pantangan ?? [])
  if (profil?.preferensi?.includes('Vegetarian')) { p.add('Tanpa Daging'); p.add('Alergi Seafood') }
  return [...p]
}

const aman = (menu, pantangan) => !menu.pantangan.some((x) => pantangan.includes(x))

export function kandidat(menus, kode, waktu, pantangan) {
  const pas = menus.filter((m) => m.waktu === waktu && m.diet.includes(kode) && aman(m, pantangan))
  if (pas.length) return { list: pas, pengganti: false }
  return { list: menus.filter((m) => m.waktu === waktu && aman(m, pantangan)), pengganti: true }
}

// Rencana 7 hari untuk satu pola diet. swaps: { "hari-waktu": menuId }
// Porsi disesuaikan ke target kalori pasien, tapi hanya di dalam rentang kalori pola diet itu.
export function buatRencana(alt, menus, profil, swaps = {}, targetKalori = null) {
  const kode = alt.kode
  const pant = pantanganEfektif(profil)
  const hari = []
  for (let d = 0; d < 7; d++) {
    const slot = {}
    URUT.forEach((w, wi) => {
      const { list, pengganti } = kandidat(menus, kode, w, pant)
      const key = `${d}-${w}`
      const pilihan = swaps[key] && menus.find((m) => m.id === swaps[key])
      const menu = pilihan || list[(d * (wi + 1) + wi) % Math.max(list.length, 1)]
      slot[w] = { menu, pengganti, key }
    })
    const isi = Object.values(slot).filter((s) => s.menu)
    hari.push({
      slot,
      kalori: isi.reduce((s, x) => s + x.menu.kalori, 0),
      harga: isi.reduce((s, x) => s + x.menu.harga, 0),
    })
  }
  const slots = hari.flatMap((h) => Object.values(h.slot))
  const mentahKalori = hari.reduce((s, h) => s + h.kalori, 0) / 7
  let porsi = 1
  if (targetKalori && alt.kalori) {
    const [lo, hi] = alt.kalori
    const tujuan = Math.min(hi, Math.max(lo, targetKalori))
    porsi = Math.round((tujuan / mentahKalori) * 20) / 20
  }
  hari.forEach((h) => { h.kalori = Math.round(h.kalori * porsi); h.harga = Math.round(h.harga * porsi / 500) * 500 })
  return {
    hari,
    porsi,
    rataKalori: hari.reduce((s, h) => s + h.kalori, 0) / 7,
    rataHarga: hari.reduce((s, h) => s + h.harga, 0) / 7,
    porsiPengganti: slots.filter((s) => s.pengganti).length / slots.length,
  }
}

export const waktuLabel = (id) => WAKTU.find((w) => w.id === id)?.label ?? id
export const URUTAN_WAKTU = URUT

// Daftar belanja mingguan: gabungkan bahan yang sama
export function daftarBelanja(rencana) {
  const peta = new Map()
  rencana.hari.forEach((h) =>
    Object.values(h.slot).forEach(({ menu }) => {
      if (!menu) return
      menu.bahan.forEach((b) => {
        const k = `${b.n}|${b.u}`
        const ada = peta.get(k) ?? { ...b, q: 0, h: 0, dipakai: new Set() }
        ada.q += b.q * (rencana.porsi ?? 1)
        ada.h += b.h * (rencana.porsi ?? 1)
        ada.dipakai.add(menu.nama)
        peta.set(k, ada)
      })
    }),
  )
  const urutKat = ['Sayur', 'Protein', 'Karbohidrat', 'Buah', 'Bumbu']
  const grup = urutKat.map((k) => ({
    kategori: k,
    item: [...peta.values()].filter((b) => b.k === k).sort((a, b) => b.h - a.h).map((b) => ({ ...b, dipakai: [...b.dipakai] })),
  })).filter((g) => g.item.length)
  return { grup, total: [...peta.values()].reduce((s, b) => s + b.h, 0) }
}

export const formatJumlah = (q, u) => {
  if (['g', 'ml'].includes(u)) q = Math.round(q / 10) * 10
  else q = Math.ceil(q * 2) / 2
  if (u === 'g' && q >= 1000) return `${(q / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg`
  if (u === 'ml' && q >= 1000) return `${(q / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} liter`
  return `${q.toLocaleString('id-ID', { maximumFractionDigits: 1 })} ${u}`
}
