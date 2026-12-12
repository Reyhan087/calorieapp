import { useMemo } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useStore } from '../../store'
import { PASIEN_LAIN } from '../../data/dummy'
import { rekomendasi } from '../../lib/spk'
import { angka } from '../../lib/format'
import { Panel, warnaKriteria } from '../../components/ui'

const f = (v, d = 4) => angka(v, d)

function Tabel({ kolom, baris, catatan }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5">
      <table className="w-full min-w-[560px] border-collapse text-[14px]">
        <thead>
          <tr className="border-b border-line text-left text-muted">
            {kolom.map((k, i) => <th key={i} className={`py-2 pr-3 font-semibold ${i ? 'text-right' : ''}`}>{k}</th>)}
          </tr>
        </thead>
        <tbody>
          {baris.map((b, r) => (
            <tr key={r} className={`border-b border-line/70 ${b.tebal ? 'font-bold' : ''}`}>
              {b.sel.map((c, i) => <td key={i} className={`num py-2 pr-3 ${i ? 'text-right' : 'font-sans font-semibold'}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {catatan && <p className="mt-2 text-[13px] text-muted">{catatan}</p>}
    </div>
  )
}

function Langkah({ n, judul, sub, children }) {
  return (
    <Panel className="p-5">
      <div className="mb-4 flex gap-3">
        <span className="num grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ink text-[15px] font-extrabold text-signal">{n}</span>
        <div><h2 className="text-[18px] font-bold">{judul}</h2>{sub && <p className="text-[14px] text-muted">{sub}</p>}</div>
      </div>
      {children}
    </Panel>
  )
}

export default function Perhitungan() {
  const { id } = useParams()
  const st = useStore()
  const p = PASIEN_LAIN.find((x) => x.id === id)
  const hasil = useMemo(() => p && rekomendasi(p, st.kriteria, st.alternatif, st.menus), [p, st.kriteria, st.alternatif, st.menus])
  if (!p) return <Navigate to="/ahli" replace />
  const K = hasil.kriteria
  const M = hasil.matriks
  const kodeHead = ['Alternatif', ...K.map((k) => k.kode)]
  const nama = (kode) => M.find((a) => a.kode === kode).nama

  return (
    <div className="space-y-5">
      <Link to={`/ahli/pasien/${id}`} className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand"><ArrowLeft size={18} /> Kembali ke {p.nama}</Link>
      <header>
        <h1 className="text-[28px] font-extrabold">Perhitungan SAW untuk {p.nama}</h1>
        <p className="mt-1 max-w-[70ch] text-[16px] text-muted">Halaman ini hanya untuk ahli gizi. Semua nilai matriks sudah berorientasi "makin tinggi makin baik" (kriteria cost sudah dibalik di skala 1–10), sehingga normalisasi memakai rumus benefit.</p>
      </header>

      <Langkah n="1" judul="Kebutuhan kalori (PERKENI 2021)">
        <ul className="space-y-1.5 text-[15px]">
          {hasil.kalori.langkah.map((l) => <li key={l.label} className="flex justify-between gap-3"><span>{l.label}</span><span className="num">{l.nilai >= 0 ? '+' : ''}{angka(l.nilai)}</span></li>)}
          <li className="flex justify-between border-t border-line pt-1.5 font-bold"><span>Kebutuhan kalori</span><span className="num">{angka(hasil.kalori.total)} kkal</span></li>
        </ul>
      </Langkah>

      <Langkah n="2" judul="Bobot kriteria personal (W)" sub="Bobot dasar × faktor kondisi pasien, lalu dinormalisasi agar totalnya 1.">
        <Tabel kolom={['Kriteria', 'Sifat asli', 'Bobot dasar', 'Bobot personal']}
          baris={[...K.map((k, i) => ({ sel: [<span key="n" className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: warnaKriteria(k.kode, i) }} />{k.kode} {k.nama}</span>, k.sifat, f(k.dasar, 2), f(k.bobot, 4)] })),
            { tebal: true, sel: ['Total', '', f(K.reduce((s, k) => s + k.dasar, 0), 2), f(K.reduce((s, k) => s + k.bobot, 0), 4)] }]} />
        {hasil.alasanBobot.length > 0 && <ul className="mt-3 space-y-1 text-[14px] text-muted">{hasil.alasanBobot.map((a) => <li key={a.teks}>• {a.teks}</li>)}</ul>}
      </Langkah>

      <Langkah n="3" judul="Matriks keputusan X" sub="C1–C3 nilai dasar tiap pola diet. C4–C6 dihitung ulang dari rencana menu, harga dan profil pasien.">
        <Tabel kolom={kodeHead} baris={M.map((a) => ({ sel: [a.nama, ...K.map((k) => f(a.nilai[k.kode], 1))] }))} />
        <ul className="mt-4 space-y-2 text-[14px]">
          {M.map((a) => (
            <li key={a.kode} className="rounded-xl bg-ice p-3">
              <span className="font-semibold">{a.nama}</span>
              <span className="mt-1 block text-muted">C4: {a.catatan.C4}. C5: {a.catatan.C5}. C6: {a.catatan.C6}.</span>
            </li>
          ))}
        </ul>
      </Langkah>

      <Langkah n="4" judul="Normalisasi R" sub="r = x / max(x) pada tiap kolom kriteria">
        <Tabel kolom={kodeHead} baris={[
          ...hasil.saw.map((s) => ({ sel: [nama(s.kode), ...K.map((k) => f(s.r[k.kode], 3))] })),
          { tebal: true, sel: ['max(x)', ...K.map((k) => f(Math.max(...M.map((a) => a.nilai[k.kode])), 1))] },
        ]} />
      </Langkah>

      <Langkah n="5" judul="Nilai preferensi V dan peringkat" sub="V = Σ (w × r). Skor yang dilihat pasien = V × 100.">
        <Tabel kolom={[...kodeHead, 'V', 'Rank']}
          baris={hasil.ranking.map((a) => ({ sel: [a.nama, ...K.map((k) => f(a.kontribusi[k.kode], 3)), <b key="v">{f(a.skor)}</b>, a.rank] }))}
          catatan="Sel C1–C6 berisi w × r, jumlahnya per baris adalah V." />
      </Langkah>
    </div>
  )
}
