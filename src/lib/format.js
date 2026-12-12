export const rupiah = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID')
export const rupiahK = (n) => (n >= 1000 ? 'Rp' + (Math.round(n / 100) / 10).toLocaleString('id-ID') + 'rb' : rupiah(n))
export const angka = (n, d = 0) => Number(n).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })
export const persen = (n, d = 0) => angka(n * 100, d) + '%'

export const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
export const hariIni = () => (new Date().getDay() + 6) % 7 // 0 = Senin

export const tglPendek = (d) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
export const tglPanjang = (d) => new Date(d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })
export const jam = (d) => new Date(d).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
export const isoHari = (d) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}

// PRNG deterministik supaya data dummy stabil di setiap reload
export function seeded(seed = 7) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}
