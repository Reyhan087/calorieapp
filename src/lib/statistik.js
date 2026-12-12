import { isoHari } from './format'

export const terakhir = (glukosa, jenis) => [...glukosa].filter((g) => !jenis || g.jenis === jenis).sort((a, b) => new Date(b.t) - new Date(a.t))[0]

export function dalamHari(list, hari) {
  const batas = Date.now() - hari * 864e5
  return list.filter((g) => new Date(g.t).getTime() >= batas)
}

export const rata = (arr) => (arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : null)

// Perkiraan HbA1c dari rata-rata glukosa (rumus ADAG: eAG = 28,7 × A1c − 46,7)
export const estimasiA1c = (avg) => (avg ? (avg + 46.7) / 28.7 : null)

export function persenDalamTarget(list) {
  if (!list.length) return null
  const ok = list.filter((g) => g.nilai >= 70 && g.nilai <= (g.jenis === 'puasa' ? 130 : 180))
  return ok.length / list.length
}

export function streak(makan) {
  let n = 0
  const d = new Date()
  const hariIniOk = Object.values(makan[isoHari(d)] ?? {}).filter(Boolean).length >= 3
  if (hariIniOk) n++
  for (let i = 1; i < 60; i++) {
    const x = new Date(); x.setDate(x.getDate() - i)
    if (Object.values(makan[isoHari(x)] ?? {}).filter(Boolean).length >= 3) n++
    else break
  }
  return n
}

export function kepatuhan(makan, hari = 14) {
  let total = 0, cek = 0
  for (let i = 1; i <= hari; i++) {
    const x = new Date(); x.setDate(x.getDate() - i)
    const m = makan[isoHari(x)]
    if (!m) continue
    total += 4
    cek += Object.values(m).filter(Boolean).length
  }
  return total ? cek / total : null
}

// Data harian untuk grafik: rata-rata per hari per jenis
export function seriHarian(glukosa, hari) {
  const out = []
  for (let i = hari - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i)
    const k = isoHari(d)
    const hariIni = glukosa.filter((g) => isoHari(g.t) === k)
    const p = hariIni.filter((g) => g.jenis === 'puasa').map((g) => g.nilai)
    const s = hariIni.filter((g) => g.jenis === '2jpp').map((g) => g.nilai)
    out.push({ tgl: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }), puasa: p.length ? Math.round(rata(p)) : null, pp: s.length ? Math.round(rata(s)) : null })
  }
  return out
}
