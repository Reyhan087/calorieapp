// 5 alternatif pola diet. `nilai` = matriks keputusan dasar (skala 1-10,
// sudah disesuaikan: makin tinggi makin baik). C4, C5, C6 dihitung ulang per pasien.
// kalori = rentang kalori harian yang wajar untuk pola diet ini (porsi bisa disesuaikan di dalam rentang).
export const ALTERNATIF_AWAL = [
  {
    kode: 'A1', kalori: [1200, 1600], nama: 'Rendah Karbohidrat', namaPanjang: 'Diet Rendah Karbohidrat (Low Carb)',
    nilai: { C1: 9, C2: 9, C3: 6, C4: 6, C5: 5, C6: 5 },
    ringkas: 'Membatasi nasi, roti dan gula; lebih banyak protein, lemak sehat dan sayur.',
    manfaat: ['Gula darah setelah makan lebih stabil', 'Membantu menurunkan berat badan', 'Mengurangi kebutuhan karbohidrat cepat'],
    tips: ['Ganti nasi dengan sayur tumis atau tahu', 'Pantau tanda hipoglikemia bila memakai insulin', 'Tetap minum air putih 2 liter'],
    warna: '#1F5FBF',
  },
  {
    kode: 'A2', kalori: [1400, 2000], nama: 'Indeks Glikemik Rendah', namaPanjang: 'Diet Indeks Glikemik Rendah',
    nilai: { C1: 7, C2: 8, C3: 8, C4: 7, C5: 6, C6: 6 },
    ringkas: 'Memilih karbohidrat yang dicerna lambat: nasi merah, ubi, oat, kacang-kacangan.',
    manfaat: ['Kenaikan gula darah lebih landai', 'Kenyang lebih lama', 'Tetap bisa makan nasi (merah)'],
    tips: ['Padukan karbohidrat dengan protein dan serat', 'Masak nasi lalu dinginkan untuk menurunkan IG', 'Hindari minuman manis kemasan'],
    warna: '#0E9F8A',
  },
  {
    kode: 'A3', kalori: [1600, 2200], nama: 'Mediterania', namaPanjang: 'Diet Mediterania',
    nilai: { C1: 6, C2: 7, C3: 8, C4: 7, C5: 4, C6: 5 },
    ringkas: 'Banyak ikan, sayur, minyak zaitun dan kacang; sedikit daging merah.',
    manfaat: ['Baik untuk jantung dan kolesterol', 'Kaya lemak tak jenuh', 'Menurunkan peradangan'],
    tips: ['Makan ikan 2-3 kali seminggu', 'Pakai minyak zaitun untuk tumisan', 'Camilan kacang tanpa garam'],
    warna: '#6A4FD0',
  },
  {
    kode: 'A4', kalori: [1500, 2100], nama: 'DASH', namaPanjang: 'Diet DASH',
    nilai: { C1: 5, C2: 7, C3: 8, C4: 7, C5: 6, C6: 6 },
    ringkas: 'Rendah garam, tinggi sayur, buah dan protein nabati; cocok bila ada hipertensi.',
    manfaat: ['Menurunkan tekanan darah', 'Banyak serat dari sayur dan buah', 'Mudah memakai bahan pasar'],
    tips: ['Batasi garam di bawah 1 sendok teh sehari', 'Ganti penyedap dengan rempah', 'Pilih buah utuh, bukan jus'],
    warna: '#C98A00',
  },
  {
    kode: 'A5', kalori: [1600, 2400], nama: 'Seimbang Standar', namaPanjang: 'Diet Seimbang Standar',
    nilai: { C1: 3, C2: 6, C3: 6, C4: 9, C5: 9, C6: 9 },
    ringkas: 'Pola "Isi Piringku" dengan porsi terukur: paling mudah dan murah dijalani.',
    manfaat: ['Paling mudah diikuti sehari-hari', 'Bahan murah dan ada di mana saja', 'Cocok sebagai langkah awal'],
    tips: ['Setengah piring sayur, seperempat lauk, seperempat nasi', 'Jadwal makan teratur 3J', 'Kurangi gorengan'],
    warna: '#5B6B82',
  },
]
