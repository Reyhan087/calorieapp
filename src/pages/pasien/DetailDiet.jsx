import { Link, useNavigate, useParams, Navigate } from 'react-router-dom'
import { ArrowLeft, Check, Lightbulb } from 'lucide-react'
import { useStore } from '../../store'
import { angka, rupiahK } from '../../lib/format'
import { URUTAN_WAKTU } from '../../lib/plan'
import MenuBaris from '../../components/MenuBaris'
import { Btn, Panel, Tone, warnaKriteria, Judul } from '../../components/ui'

export default function DetailDiet() {
  const { kode } = useParams()
  const st = useStore()
  const nav = useNavigate()
  const a = st.hasil.ranking.find((x) => x.kode === kode)
  if (!a) return <Navigate to="/app/rekomendasi" replace />
  const aktif = st.diet === kode
  const hari = a.rencana.hari[0]

  return (
    <div className="space-y-5">
      <Link to="/app/rekomendasi" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand"><ArrowLeft size={18} /> Semua rekomendasi</Link>

      <section className="rounded-3xl bg-ink p-6 text-white">
        <div className="flex flex-wrap items-center gap-2">
          <Tone nada={a.rank === 1 ? 'ok' : 'info'}>Peringkat {a.rank} untukmu</Tone>
          {aktif && <Tone nada="ok">Diet aktif</Tone>}
        </div>
        <h1 className="mt-3 text-[30px] font-extrabold leading-tight">{a.namaPanjang}</h1>
        <p className="mt-2 max-w-[60ch] text-[16px] text-white/75">{a.ringkas}</p>
        <dl className="mt-6 grid grid-cols-3 gap-3 sm:gap-4 border-t border-white/10 pt-5">
          <div className="min-w-0"><dt className="text-[12px] sm:text-[13px] text-white/60">Skor kecocokan</dt><dd className="num whitespace-nowrap text-[21px] sm:text-[26px] font-extrabold text-signal">{Math.round(a.skor * 100)}<span className="text-[15px] font-semibold text-white/50">/100</span></dd></div>
          <div className="min-w-0"><dt className="text-[12px] sm:text-[13px] text-white/60">Kalori/hari</dt><dd className="num whitespace-nowrap text-[21px] sm:text-[26px] font-extrabold">{angka(a.rencana.rataKalori)}</dd></div>
          <div className="min-w-0"><dt className="text-[12px] sm:text-[13px] text-white/60">Biaya/hari</dt><dd className="num whitespace-nowrap text-[21px] sm:text-[26px] font-extrabold">{rupiahK(a.rencana.rataHarga)}</dd></div>
        </dl>
        {!aktif && <Btn variant="signal" size="lg" className="mt-6 w-full sm:w-auto" onClick={() => { st.pilihDiet(kode, st.hasil.ranking[0].kode); nav('/app/rencana') }}>Pilih diet ini & buat rencana minggu ini</Btn>}
      </section>

      <div className="grid gap-5 [&>*]:min-w-0 md:grid-cols-2">
        <Panel className="p-5">
          <Judul sub="Skala 1–10, makin tinggi makin baik">Nilai per kriteria</Judul>
          <ul className="space-y-3">
            {st.hasil.kriteria.map((k, i) => (
              <li key={k.kode}>
                <div className="flex justify-between text-[14px]"><span>{k.nama}</span><span className="num font-bold">{angka(a.nilai[k.kode], 1)}</span></div>
                <div className="mt-1 h-2 rounded-full bg-ice"><div className="h-2 rounded-full" style={{ width: `${a.nilai[k.kode] * 10}%`, background: warnaKriteria(k.kode, i) }} /></div>
                {a.catatan[k.kode] && <p className="mt-1 text-[13px] text-muted">{a.catatan[k.kode]}</p>}
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-5">
          <Panel className="p-5">
            <Judul>Kenapa cocok untukmu</Judul>
            <ul className="space-y-2 text-[15px]">
              {a.alasan.plus.map((x) => <li key={x.kode} className="flex gap-2"><Check size={18} className="mt-0.5 shrink-0 text-ok" strokeWidth={3} />{x.teks}</li>)}
              {a.manfaat.map((m) => <li key={m} className="flex gap-2"><Check size={18} className="mt-0.5 shrink-0 text-ok" strokeWidth={3} />{m}</li>)}
            </ul>
          </Panel>
          <Panel className="p-5">
            <Judul>Tips menjalani</Judul>
            <ul className="space-y-2 text-[15px]">
              {a.tips.map((t) => <li key={t} className="flex gap-2"><Lightbulb size={18} className="mt-0.5 shrink-0 text-warn" />{t}</li>)}
            </ul>
          </Panel>
        </div>
      </div>

      <Panel className="px-5 pt-5 pb-2">
        <Judul sub={`${angka(hari.kalori)} kkal · ${rupiahK(hari.harga)}${a.rencana.porsi !== 1 ? ` · porsi ×${angka(a.rencana.porsi, 2)}` : ''}`}>Contoh menu satu hari</Judul>
        <div className="divide-y divide-line">
          {URUTAN_WAKTU.map((w) => hari.slot[w].menu && <MenuBaris key={w} menu={hari.slot[w].menu} waktu={w} porsi={a.rencana.porsi} pengganti={hari.slot[w].pengganti} />)}
        </div>
      </Panel>
    </div>
  )
}
