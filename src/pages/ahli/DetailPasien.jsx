import { useMemo, useState } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { ArrowLeft, Calculator } from 'lucide-react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceArea } from 'recharts'
import { useStore } from '../../store'
import { PASIEN_LAIN } from '../../data/dummy'
import { rekomendasi } from '../../lib/spk'
import { seriHarian } from '../../lib/statistik'
import { angka, persen, rupiahK } from '../../lib/format'
import { pantanganEfektif } from '../../lib/plan'
import { ringkasPasien } from './Dashboard'
import KartuKesehatan from '../../components/KartuKesehatan'
import { Btn, Panel, Tone, Judul, Toast } from '../../components/ui'

export default function DetailPasien() {
  const { id } = useParams()
  const st = useStore()
  const [catatan, setCatatan] = useState('')
  const [toast, setToast] = useState('')
  const raw = PASIEN_LAIN.find((p) => p.id === id)
  const p = useMemo(() => raw && ringkasPasien(raw), [raw])
  const hasil = useMemo(() => p && rekomendasi(p, st.kriteria, st.alternatif, st.menus), [p, st.kriteria, st.alternatif, st.menus])
  const seri = useMemo(() => raw && seriHarian(raw.glukosa, 30), [raw])
  if (!p) return <Navigate to="/ahli" replace />
  const dietAktif = st.alternatif.find((a) => a.kode === p.diet)
  const posisi = hasil.ranking.find((a) => a.kode === p.diet)?.rank

  return (
    <div className="space-y-6">
      <Link to="/ahli" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand"><ArrowLeft size={18} /> Semua pasien</Link>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[30px] font-extrabold">{p.nama}</h1>
          <p className="text-[15px] text-muted">{p.jk === 'L' ? 'Laki-laki' : 'Perempuan'}, {p.usia} th · budget {rupiahK(p.budget)}/hari · {[...p.preferensi, ...pantanganEfektif(p)].join(', ') || 'tanpa preferensi khusus'}</p>
        </div>
        {p.risiko === 'ok' ? <Tone nada="ok">Stabil</Tone> : <div className="flex flex-wrap gap-1.5">{p.alasan.map((a) => <Tone key={a} nada={p.risiko}>{a}</Tone>)}</div>}
      </header>

      <div className="grid gap-6 [&>*]:min-w-0 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Panel className="p-5">
            <Judul sub="Rata-rata harian, 30 hari">Gula darah</Judul>
            <div className="h-64">
              <ResponsiveContainer>
                <LineChart data={seri} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke="#E4EAF2" vertical={false} />
                  <ReferenceArea y1={80} y2={130} fill="#0E9F8A" fillOpacity={0.1} />
                  <XAxis dataKey="tgl" tick={{ fontSize: 12, fill: '#5B6B82' }} tickLine={false} axisLine={false} minTickGap={24} />
                  <YAxis domain={[60, 300]} tick={{ fontSize: 12, fill: '#5B6B82' }} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Line dataKey="puasa" name="Puasa" stroke="#257de0" strokeWidth={2} dot={false} connectNulls />
                  <Line dataKey="pp" name="2 jam setelah makan" stroke="#f47230" strokeWidth={2} dot={false} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex gap-4 text-[13px]">
              <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 bg-[#257de0]" />Puasa</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 bg-[#f47230]" />2 jam setelah makan</span>
            </div>
          </Panel>

          <Panel className="p-5">
            <Judul sub="Dihitung ulang dengan kriteria & bobot terbaru (SAW)" aksi={<Link to={`/ahli/pasien/${p.id}/perhitungan`} className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand hover:underline"><Calculator size={16} /> Lihat perhitungan SAW</Link>}>Rekomendasi sistem</Judul>
            <ol className="divide-y divide-line">
              {hasil.ranking.map((a) => (
                <li key={a.kode} className="flex items-center gap-3 py-2.5">
                  <span className={`num grid h-8 w-8 place-items-center rounded-lg text-[14px] font-extrabold ${a.rank === 1 ? 'bg-ink text-signal' : 'bg-ice'}`}>{a.rank}</span>
                  <span className="flex-1 font-semibold">{a.namaPanjang}</span>
                  {a.kode === p.diet && <Tone nada="info">Dijalani</Tone>}
                  <span className="num w-14 text-right font-bold">{Math.round(a.skor * 100)}</span>
                </li>
              ))}
            </ol>
            {posisi > 1 && <p className="mt-3 rounded-xl bg-warn-soft p-3 text-[14px]">Pasien menjalani {dietAktif.nama} (peringkat {posisi}). Pertimbangkan diskusi tentang {hasil.ranking[0].nama} saat kontrol berikutnya.</p>}
          </Panel>
        </div>

        <div className="space-y-6">
          <KartuKesehatan p={p} ringkas />
          <Panel className="p-5">
            <dl className="grid grid-cols-2 gap-4 text-[14px]">
              <div><dt className="text-muted">Kepatuhan makan</dt><dd className="num text-[22px] font-bold">{persen(p.patuh)}</dd></div>
              <div><dt className="text-muted">Dalam target (7 hari)</dt><dd className="num text-[22px] font-bold">{persen(p.dalamTarget ?? 0)}</dd></div>
              <div><dt className="text-muted">Puasa terakhir</dt><dd className="num text-[22px] font-bold">{p.terakhir?.nilai ?? '—'}</dd></div>
              <div><dt className="text-muted">Kalori target</dt><dd className="num text-[22px] font-bold">{angka(hasil.kalori.total)}</dd></div>
            </dl>
          </Panel>
          <Panel className="p-5">
            <Judul>Catatan untuk pasien</Judul>
            <textarea value={catatan} onChange={(e) => setCatatan(e.target.value)} rows={4} placeholder="Contoh: kurangi porsi nasi merah saat makan malam menjadi 80 g."
              className="w-full rounded-xl border border-line p-3 text-[15px] outline-none focus:border-brand" />
            <Btn className="mt-3 w-full" disabled={!catatan.trim()} onClick={() => { setCatatan(''); setToast('Catatan terkirim ke pasien'); setTimeout(() => setToast(''), 1800) }}>Kirim catatan</Btn>
          </Panel>
        </div>
      </div>
      <Toast pesan={toast} />
    </div>
  )
}
