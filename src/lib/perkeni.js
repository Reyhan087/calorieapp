// Perhitungan kebutuhan kalori menurut Konsensus PERKENI 2021
export function imt(bb, tb) {
  const m = tb / 100
  return bb / (m * m)
}

export function kategoriImt(v) {
  if (v < 18.5) return { label: 'Berat badan kurang', nada: 'warn' }
  if (v < 23) return { label: 'Normal', nada: 'ok' }
  if (v < 25) return { label: 'Berat badan lebih', nada: 'warn' }
  if (v < 30) return { label: 'Obesitas I', nada: 'bad' }
  return { label: 'Obesitas II', nada: 'bad' }
}

// Berat badan ideal (Broca dimodifikasi)
export function bbi(tb, jk) {
  const pendek = (jk === 'L' && tb < 160) || (jk === 'P' && tb < 150)
  return pendek ? tb - 100 : 0.9 * (tb - 100)
}

export const AKTIVITAS = {
  rendah: { label: 'Ringan', ket: 'Kerja kantor, jarang olahraga', faktor: 0.1 },
  sedang: { label: 'Sedang', ket: 'Jalan kaki rutin, olahraga 2-3x seminggu', faktor: 0.2 },
  tinggi: { label: 'Berat', ket: 'Kerja fisik atau olahraga hampir tiap hari', faktor: 0.3 },
}

export function kebutuhanKalori({ bb, tb, jk, usia, aktivitas }) {
  const ideal = bbi(tb, jk)
  const basal = ideal * (jk === 'L' ? 30 : 25)
  const v = imt(bb, tb)
  const langkah = [{ label: `Kalori basal (BBI ${ideal.toFixed(1)} kg × ${jk === 'L' ? 30 : 25} kkal)`, nilai: basal }]

  let koreksiUsia = 0
  if (usia >= 70) koreksiUsia = -0.2
  else if (usia >= 60) koreksiUsia = -0.1
  else if (usia >= 40) koreksiUsia = -0.05
  if (koreksiUsia) langkah.push({ label: `Koreksi usia ${usia} th (${koreksiUsia * 100}%)`, nilai: basal * koreksiUsia })

  const fa = AKTIVITAS[aktivitas]?.faktor ?? 0.2
  langkah.push({ label: `Aktivitas ${AKTIVITAS[aktivitas]?.label.toLowerCase()} (+${fa * 100}%)`, nilai: basal * fa })

  let koreksiBb = 0
  if (v >= 25) koreksiBb = -0.2
  else if (v >= 23) koreksiBb = -0.1
  else if (v < 18.5) koreksiBb = 0.2
  if (koreksiBb) langkah.push({ label: `Koreksi berat badan (${koreksiBb > 0 ? '+' : ''}${koreksiBb * 100}%)`, nilai: basal * koreksiBb })

  let total = langkah.reduce((s, l) => s + l.nilai, 0)
  const minimum = jk === 'L' ? 1200 : 1000
  if (total < minimum) {
    langkah.push({ label: `Dinaikkan ke batas minimum ${minimum} kkal`, nilai: minimum - total })
    total = minimum
  }
  return { total: Math.round(total / 10) * 10, bbi: ideal, imt: v, langkah }
}

// Status kontrol glukosa (target PERKENI)
export function statusHba1c(h) {
  if (h == null || h === '') return null
  if (h < 7) return { label: 'Terkendali', nada: 'ok' }
  if (h < 9) return { label: 'Belum terkendali', nada: 'warn' }
  return { label: 'Tinggi', nada: 'bad' }
}

export function statusGula(nilai, jenis = 'puasa') {
  if (nilai < 70) return { label: 'Terlalu rendah', nada: 'bad' }
  const batas = jenis === 'puasa' ? 130 : 180
  if (nilai <= batas) return { label: 'Dalam target', nada: 'ok' }
  if (nilai <= batas + 50) return { label: 'Di atas target', nada: 'warn' }
  return { label: 'Tinggi', nada: 'bad' }
}
