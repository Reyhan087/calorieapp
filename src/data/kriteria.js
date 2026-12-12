// Kriteria & bobot dasar Calorie (C1..C6, total 100%)
export const KRITERIA_AWAL = [
  { kode: 'C1', nama: 'Indeks Glikemik', sifat: 'cost', bobot: 0.25, ket: 'Makin rendah indeks glikemik makin aman bagi gula darah' },
  { kode: 'C2', nama: 'Gula Tambahan', sifat: 'cost', bobot: 0.2, ket: 'Makin rendah gula tambahan makin baik' },
  { kode: 'C3', nama: 'Serat', sifat: 'benefit', bobot: 0.2, ket: 'Serat membantu menahan lonjakan gula darah' },
  { kode: 'C4', nama: 'Kesesuaian Kalori', sifat: 'benefit', bobot: 0.15, ket: 'Seberapa dekat kalori harian diet dengan kebutuhan pasien (PERKENI)' },
  { kode: 'C5', nama: 'Harga', sifat: 'cost', bobot: 0.1, ket: 'Biaya menu harian dibanding budget pasien' },
  { kode: 'C6', nama: 'Kemudahan Penerapan', sifat: 'benefit', bobot: 0.1, ket: 'Kepraktisan, cocok dengan preferensi & pantangan pasien' },
]

// Preferensi & pantangan (master dari skema lama)
export const PREFERENSI = ['Suka Nasi', 'Vegetarian', 'Rendah Gula', 'Tinggi Protein', 'Diet Keto']
export const PANTANGAN = ['Tidak Suka Pedas', 'Alergi Seafood', 'Tanpa Daging', 'Alergi Kacang', 'Bebas Gluten']
