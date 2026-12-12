// Mesin SPK Calorie: personalisasi + SAW (Simple Additive Weighting)
import { kebutuhanKalori } from './perkeni'
import { buatRencana } from './plan'
import { rupiahK, angka } from './format'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const bulat = (v) => Math.round(v * 10) / 10

// 1) Bobot personal: bobot dasar ahli gizi dikali faktor sesuai kondisi pasien, lalu dinormalisasi
export function bobotPersonal(profil, kriteria) {
  const aktif = kriteria.filter((k) => k.aktif !== false)
  const faktor = Object.fromEntries(aktif.map((k) => [k.kode, 1]))
  const alasan = []
  const kalori = kebutuhanKalori(profil)

  const h = Number(profil.hba1c) || null
  const g = Number(profil.gdp) || null
  const berat = (h && h >= 9) || (!h && g >= 180)
  const sedang = !berat && ((h && h >= 7) || (!h && g > 130))
  const sumber = h ? `HbA1c ${angka(h, 1)}%` : `gula darah puasa ${g} mg/dL`
  if (berat) { faktor.C1 *= 1.5; faktor.C2 *= 1.3; alasan.push({ kode: 'C1', teks: `${sumber} tergolong tinggi, jadi indeks glikemik dan gula tambahan diberi bobot jauh lebih besar.` }) }
  else if (sedang) { faktor.C1 *= 1.25; faktor.C2 *= 1.15; alasan.push({ kode: 'C1', teks: `${sumber} belum terkendali, jadi indeks glikemik diberi bobot lebih besar.` }) }
  else if (h || g) { faktor.C1 *= 0.8; faktor.C6 *= 1.3; alasan.push({ kode: 'C6', teks: `${sumber} sudah terkendali, jadi diet yang mudah dijalani jangka panjang lebih diutamakan.` }) }

  if (kalori.imt >= 25) { faktor.C4 *= 1.4; alasan.push({ kode: 'C4', teks: `IMT ${angka(kalori.imt, 1)} termasuk obesitas, jadi ketepatan kalori lebih penting.` }) }
  else if (kalori.imt < 18.5) { faktor.C4 *= 1.3; alasan.push({ kode: 'C4', teks: `IMT ${angka(kalori.imt, 1)} di bawah normal, jadi kalori harus cukup.` }) }

  const b = Number(profil.budget)
  if (b <= 30000) { faktor.C5 *= 1.7; alasan.push({ kode: 'C5', teks: `Budget ${rupiahK(b)}/hari cukup ketat, jadi harga diberi bobot lebih besar.` }) }
  else if (b <= 45000) { faktor.C5 *= 1.2 }
  else if (b >= 70000) { faktor.C5 *= 0.7; alasan.push({ kode: 'C5', teks: `Budget ${rupiahK(b)}/hari longgar, jadi harga tidak terlalu menentukan.` }) }

  if (profil.usia >= 60) { faktor.C6 *= 1.4; alasan.push({ kode: 'C6', teks: `Usia ${profil.usia} tahun, jadi diet yang mudah dijalani lebih diutamakan.` }) }

  const mentah = aktif.map((k) => ({ ...k, dasar: k.bobot, mentah: k.bobot * (faktor[k.kode] ?? 1) }))
  const total = mentah.reduce((s, k) => s + k.mentah, 0)
  return { kriteria: mentah.map((k) => ({ ...k, bobot: k.mentah / total })), alasan, kalori }
}

// 2) Matriks keputusan personal: C4, C5, C6 dihitung ulang dari rencana menu & profil
export function matriksPersonal(profil, kriteria, alternatif, menus, kalori) {
  const pref = profil.preferensi ?? []
  return alternatif.filter((a) => a.aktif !== false).map((a) => {
    const r = buatRencana(a, menus, profil, {}, kalori.total)
    const nilai = {}
    const catatan = {}
    kriteria.forEach((k) => { nilai[k.kode] = a.nilai[k.kode] ?? 5 })

    if ('C4' in nilai) {
      const selisih = Math.abs(r.rataKalori - kalori.total)
      nilai.C4 = bulat(clamp(10 - selisih / 70, 1, 10))
      catatan.C4 = `Rata-rata menu ${Math.round(r.rataKalori)} kkal vs kebutuhan ${kalori.total} kkal`
    }
    if ('C5' in nilai) {
      const rasio = r.rataHarga / (Number(profil.budget) || 40000)
      nilai.C5 = bulat(clamp(10 - (rasio - 0.5) * 8, 1, 10))
      catatan.C5 = `Biaya ±${rupiahK(r.rataHarga)}/hari dari budget ${rupiahK(profil.budget)}`
    }
    if ('C6' in nilai) {
      let v = a.nilai.C6 ?? 5
      const ket = []
      if (r.porsiPengganti > 0) { v -= r.porsiPengganti * 8; ket.push(`${Math.round(r.porsiPengganti * 100)}% menu perlu pengganti karena pantangan`) }
      if (pref.includes('Suka Nasi')) { if (a.kode === 'A1') { v -= 3; ket.push('membatasi nasi, padahal kamu suka nasi') } if (a.kode === 'A5' || a.kode === 'A2') v += 0.5 }
      if (pref.includes('Diet Keto') && a.kode === 'A1') { v += 1.5; ket.push('sejalan dengan preferensi keto') }
      if (pref.includes('Tinggi Protein') && (a.kode === 'A1' || a.kode === 'A3')) v += 1
      if (profil.hipertensi && a.kode === 'A4') { v += 1.5; ket.push('rendah garam, cocok untuk hipertensi') }
      if (profil.hipertensi && a.kode === 'A3') v += 0.5
      nilai.C6 = bulat(clamp(v, 1, 10))
      catatan.C6 = ket.length ? ket.join('; ') : 'Tidak ada konflik dengan preferensi'
    }
    return { ...a, nilai, catatan, rencana: r }
  })
}

// 3) SAW — semua nilai sudah berorientasi "makin tinggi makin baik" → normalisasi benefit
export function saw(matriks, kriteria) {
  const maks = Object.fromEntries(kriteria.map((k) => [k.kode, Math.max(...matriks.map((a) => a.nilai[k.kode]))]))
  return matriks.map((a) => {
    const r = Object.fromEntries(kriteria.map((k) => [k.kode, a.nilai[k.kode] / maks[k.kode]]))
    const kontribusi = Object.fromEntries(kriteria.map((k) => [k.kode, r[k.kode] * k.bobot]))
    return { kode: a.kode, r, kontribusi, skor: Object.values(kontribusi).reduce((s, v) => s + v, 0) }
  })
}

// 4) Jalankan semuanya dan susun penjelasan
export function rekomendasi(profil, kriteriaSemua, alternatif, menus) {
  const { kriteria, alasan, kalori } = bobotPersonal(profil, kriteriaSemua)
  const matriks = matriksPersonal(profil, kriteria, alternatif, menus, kalori)
  const s = saw(matriks, kriteria)

  // skor = nilai preferensi V dari SAW (0–1); urutan = V terbesar
  const ranking = matriks.map((a) => {
    const sa = s.find((x) => x.kode === a.kode)
    return { ...a, skor: sa.skor, r: sa.r, kontribusi: sa.kontribusi }
  }).sort((a, b) => b.skor - a.skor).map((a, i) => ({ ...a, rank: i + 1 }))

  ranking.forEach((a) => { a.alasan = jelaskan(a, ranking, kriteria, profil, kalori) })
  return { kriteria, alasanBobot: alasan, kalori, matriks, saw: s, ranking }
}

// Penjelasan bahasa awam: kriteria dengan kontribusi terbesar & selisih dari rata-rata
function jelaskan(a, semua, kriteria, profil, kalori) {
  const rata = Object.fromEntries(kriteria.map((k) => [k.kode, semua.reduce((s, x) => s + x.nilai[k.kode], 0) / semua.length]))
  const unggul = kriteria
    .map((k) => ({ k, beda: (a.nilai[k.kode] - rata[k.kode]) * k.bobot }))
    .sort((x, y) => y.beda - x.beda)
  const teks = {
    C1: 'Indeks glikemiknya rendah, jadi gula darah naik lebih pelan',
    C2: 'Hampir tanpa gula tambahan',
    C3: 'Tinggi serat dari sayur dan biji-bijian',
    C4: `Kalorinya paling pas dengan kebutuhanmu ${kalori.total} kkal`,
    C5: `Biayanya ±${rupiahK(a.rencana.rataHarga)}/hari, masuk budget ${rupiahK(profil.budget)}`,
    C6: 'Paling mudah dijalani dengan preferensimu',
  }
  const lemah = {
    C1: 'Indeks glikemik lebih tinggi dibanding pilihan lain',
    C2: 'Masih ada gula tambahan',
    C3: 'Serat lebih sedikit',
    C4: `Kalori menu (${Math.round(a.rencana.rataKalori)} kkal) kurang pas dengan kebutuhanmu`,
    C5: `Biaya ±${rupiahK(a.rencana.rataHarga)}/hari melebihi budget`,
    C6: a.catatan.C6 && a.catatan.C6 !== 'Tidak ada konflik dengan preferensi' ? `Kurang praktis: ${a.catatan.C6}` : 'Lebih sulit dijalani sehari-hari',
  }
  return {
    plus: unggul.filter((u) => u.beda > 0.001).slice(0, 3).map((u) => ({ kode: u.k.kode, teks: teks[u.k.kode] ?? `Unggul di ${u.k.nama}` })),
    minus: unggul.filter((u) => u.beda < -0.01).slice(-1).map((u) => ({ kode: u.k.kode, teks: lemah[u.k.kode] ?? `Lemah di ${u.k.nama}` })),
  }
}
