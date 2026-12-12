import { seeded, isoHari } from '../lib/format'

export const PROFIL_DEMO = {
  nama: 'Budi Santoso', jk: 'L', usia: 52, bb: 82, tb: 168, aktivitas: 'rendah',
  gdp: 168, hba1c: 8.4, budget: 40000, hipertensi: false,
  preferensi: ['Suka Nasi'], pantangan: ['Tidak Suka Pedas'],
}

// Riwayat gula darah 30 hari: turun pelan setelah mulai diet (hari ke-12)
export function riwayatGlukosa(seed = 11, awalPuasa = 172, akhirPuasa = 116, hari = 30) {
  const r = seeded(seed)
  const out = []
  const now = new Date()
  for (let i = hari - 1; i >= 0; i--) {
    const d = new Date(now); d.setDate(now.getDate() - i)
    const prog = Math.max(0, (hari - 1 - i - 10) / (hari - 11))
    const base = awalPuasa - (awalPuasa - akhirPuasa) * prog
    const pagi = new Date(d); pagi.setHours(6, 30 + Math.floor(r() * 20), 0, 0)
    out.push({ id: `g${seed}-${i}p`, t: pagi.toISOString(), jenis: 'puasa', nilai: Math.round(base + (r() - 0.5) * 22) })
    if (r() > 0.35 || i < 3) {
      const siang = new Date(d); siang.setHours(14, 10 + Math.floor(r() * 30), 0, 0)
      out.push({ id: `g${seed}-${i}s`, t: siang.toISOString(), jenis: '2jpp', nilai: Math.round(base * 1.38 + (r() - 0.5) * 34) })
    }
  }
  return out.filter((g) => new Date(g.t) <= now)
}

export function riwayatBerat(awal = 84.2, akhir = 82, hari = 30) {
  const r = seeded(5)
  const out = []
  const now = new Date()
  for (let i = hari - 1; i >= 0; i -= 3) {
    const d = new Date(now); d.setDate(now.getDate() - i); d.setHours(6, 0, 0, 0)
    out.push({ id: `b${i}`, t: d.toISOString(), nilai: Math.round((akhir + (awal - akhir) * (i / hari) + (r() - 0.5) * 0.4) * 10) / 10 })
  }
  return out
}

// Centang makan 14 hari terakhir (kepatuhan ±80%)
export function riwayatMakan() {
  const r = seeded(3)
  const out = {}
  const now = new Date()
  for (let i = 13; i >= 1; i--) {
    const d = new Date(now); d.setDate(now.getDate() - i)
    out[isoHari(d)] = Object.fromEntries(['sarapan', 'siang', 'camilan', 'malam'].map((w) => [w, r() < 0.82]))
  }
  out[isoHari(now)] = { sarapan: true }
  return out
}

export const PENGINGAT_AWAL = [
  { id: 'p1', label: 'Cek gula darah puasa', jam: '06:30', aktif: true },
  { id: 'p2', label: 'Sarapan', jam: '07:00', aktif: true },
  { id: 'p3', label: 'Makan siang', jam: '12:30', aktif: true },
  { id: 'p4', label: 'Cek gula darah 2 jam setelah makan', jam: '14:30', aktif: true },
  { id: 'p5', label: 'Camilan sehat', jam: '15:30', aktif: false },
  { id: 'p6', label: 'Makan malam', jam: '18:30', aktif: true },
  { id: 'p7', label: 'Minum obat (metformin)', jam: '19:00', aktif: true },
]

// Pasien yang dipantau ahli gizi
const P = (id, nama, jk, usia, bb, tb, aktivitas, gdp, hba1c, budget, preferensi, pantangan, hipertensi, diet, seed, awal, akhir, patuh) => ({
  id, nama, jk, usia, bb, tb, aktivitas, gdp, hba1c, budget, preferensi, pantangan, hipertensi, diet, patuh,
  glukosa: riwayatGlukosa(seed, awal, akhir, 30),
})

export const PASIEN_LAIN = [
  P('u1', 'Budi Santoso', 'L', 52, 82, 168, 'rendah', 168, 8.4, 40000, ['Suka Nasi'], ['Tidak Suka Pedas'], false, 'A2', 11, 172, 116, 0.82),
  P('u2', 'Siti Rahmawati', 'P', 64, 58, 152, 'sedang', 140, 7.1, 35000, [], ['Alergi Seafood'], true, 'A4', 21, 142, 118, 0.91),
  P('u3', 'Andi Pratama', 'L', 35, 95, 175, 'sedang', 230, 10.2, 80000, ['Tinggi Protein', 'Diet Keto'], [], false, 'A1', 31, 236, 214, 0.48),
  P('u4', 'Dewi Lestari', 'P', 45, 60, 160, 'rendah', 120, 6.6, 40000, ['Vegetarian'], ['Alergi Kacang'], false, 'A2', 41, 124, 112, 0.88),
  P('u5', 'Made Wirawan', 'L', 58, 76, 165, 'tinggi', 155, 7.8, 45000, ['Suka Nasi'], [], true, 'A4', 51, 160, 139, 0.74),
  P('u6', 'Rina Marlina', 'P', 39, 71, 155, 'sedang', 198, 9.3, 30000, ['Suka Nasi'], ['Tidak Suka Pedas'], false, 'A5', 61, 205, 192, 0.55),
  P('u7', 'Hendra Gunawan', 'L', 67, 68, 170, 'rendah', 132, 7.0, 55000, [], ['Bebas Gluten'], true, 'A3', 71, 138, 121, 0.86),
  P('u8', 'Yuliana Putri', 'P', 29, 54, 158, 'tinggi', 110, 6.2, 40000, ['Rendah Gula'], [], false, 'A5', 81, 115, 104, 0.93),
]
