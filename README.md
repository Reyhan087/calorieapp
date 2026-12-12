# Calorie v2

Web app rekomendasi pola diet untuk penderita diabetes melitus (metode SAW yang dipersonalisasi).
React + Vite + Tailwind CSS, semua data dummy (disimpan di localStorage browser).

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # hasil di folder dist/
```

## Deploy ke Vercel

1. Push folder ini ke repository GitHub.
2. Di vercel.com pilih **Add New → Project**, impor repository tersebut.
3. Framework preset: **Vite** (build `npm run build`, output `dist`). Klik Deploy.

## Akun demo

- **Coba akun demo**: pasien Budi Santoso dengan riwayat gula darah 30 hari dan diet aktif.
- **Isi profil kesehatan**: mulai sebagai pasien baru.
- **Masuk sebagai ahli gizi**: panel pemantauan pasien, kriteria & bobot, alternatif, menu.
- Profil → "Hapus data & mulai ulang" mengembalikan semua data ke awal.

## Struktur

```
src/
  data/        kriteria, 5 alternatif, 30 menu lokal + harga, pasien dummy
  lib/
    perkeni.js     IMT, BBI, kebutuhan kalori PERKENI 2021, status gula darah
    spk.js         bobot personal, matriks personal (C4–C6), SAW, penjelasan
    plan.js        rencana menu 7 hari, filter pantangan, daftar belanja
    statistik.js   tren gula darah, estimasi HbA1c, kepatuhan, streak
  pages/pasien     Mulai, Rekomendasi, DetailDiet, Rencana, Belanja,
                   Resep, Beranda, Catat, Progres, Profil
  pages/ahli       Dashboard, DetailPasien, Perhitungan (SAW), Kriteria, Alternatif, KelolaMenu
```

## Cara personalisasi bekerja

1. **Bobot**: bobot dasar ahli gizi (C1 25%, C2 20%, C3 20%, C4 15%, C5 10%, C6 10%) dikalikan faktor kondisi pasien,
   lalu dinormalisasi. HbA1c ≥ 9% → C1 ×1,5 dan C2 ×1,3; 7–9% → C1 ×1,25 dan C2 ×1,15; < 7% → C1 ×0,8 dan C6 ×1,3;
   IMT ≥ 25 → C4 ×1,4; budget ≤ Rp30rb → C5 ×1,7; usia ≥ 60 → C6 ×1,4.
2. **Matriks**: C1–C3 nilai dasar tiap pola diet. C4 (kesesuaian kalori) dihitung dari rata-rata kalori rencana menu
   dibanding kebutuhan kalori PERKENI. C5 (harga) dari biaya menu harian dibanding budget. C6 (kemudahan)
   dikurangi bila banyak menu harus diganti karena pantangan atau bertentangan dengan preferensi.
3. **SAW**: matriks personal dinormalisasi (r = x / max x), lalu V = Σ w × r. Urutan rekomendasi = V terbesar; pasien melihat skor V × 100.
   Pasien tidak melihat detail perhitungan. Ahli gizi bisa membukanya di Pasien → pilih pasien → "Lihat perhitungan SAW".
