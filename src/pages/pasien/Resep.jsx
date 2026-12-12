import { useNavigate, useParams, Navigate } from 'react-router-dom'
import { ArrowLeft, Clock, Flame, Wallet, Activity } from 'lucide-react'
import { useStore } from '../../store'
import { rupiahK } from '../../lib/format'
import { formatJumlah, waktuLabel } from '../../lib/plan'
import { IkonWaktu } from '../../components/MenuBaris'
import { Panel, Tone } from '../../components/ui'

export default function Resep() {
  const { id } = useParams()
  const st = useStore()
  const nav = useNavigate()
  const m = st.menus.find((x) => x.id === id)
  if (!m) return <Navigate to="/app/rencana" replace />
  const porsi = st.rencana?.porsi ?? 1
  const ig = m.ig <= 55 ? { nada: 'ok', l: 'IG rendah' } : m.ig <= 69 ? { nada: 'warn', l: 'IG sedang' } : { nada: 'bad', l: 'IG tinggi' }
  return (
    <div className="space-y-5">
      <button onClick={() => nav(-1)} className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand"><ArrowLeft size={18} /> Kembali</button>
      <header className="flex items-start gap-4">
        <IkonWaktu w={m.waktu} className="h-14 w-14" />
        <div>
          <div className="text-[14px] font-semibold text-muted">{waktuLabel(m.waktu)}</div>
          <h1 className="text-[28px] font-extrabold leading-tight">{m.nama}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <Tone nada={ig.nada}>{ig.l}</Tone>
            {m.diet.map((k) => <Tone key={k} nada="mute">{st.alternatif.find((a) => a.kode === k)?.nama}</Tone>)}
          </div>
        </div>
      </header>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[[Flame, 'Kalori', `${Math.round(m.kalori * porsi)} kkal`], [Activity, 'Indeks glikemik', m.ig], [Wallet, 'Biaya', rupiahK(m.harga * porsi)], [Clock, 'Waktu masak', `${m.menit} menit`]].map(([I, l, v]) => (
          <div key={l} className="rounded-2xl border border-line bg-white p-4"><dt className="flex items-center gap-1.5 text-[13px] text-muted"><I size={15} />{l}</dt><dd className="num mt-1 text-[20px] font-bold">{v}</dd></div>
        ))}
      </dl>
      <div className="grid gap-5 [&>*]:min-w-0 md:grid-cols-2">
        <Panel className="p-5">
          <h2 className="mb-2 text-[18px] font-bold">Bahan {porsi !== 1 && <span className="text-[14px] font-semibold text-muted">(porsi ×{porsi.toLocaleString('id-ID')})</span>}</h2>
          <ul className="divide-y divide-line">
            {m.bahan.map((b) => <li key={b.n} className="flex justify-between gap-3 py-2.5 text-[15px]"><span>{b.n}</span><span className="num font-semibold">{formatJumlah(b.q * porsi, b.u)}</span></li>)}
          </ul>
        </Panel>
        <Panel className="p-5">
          <h2 className="mb-3 text-[18px] font-bold">Cara membuat</h2>
          <ol className="space-y-3">
            {m.langkah.map((l, i) => <li key={i} className="flex gap-3 text-[15px]"><span className="num grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-ice text-[14px] font-bold">{i + 1}</span><span className="pt-0.5">{l}</span></li>)}
          </ol>
        </Panel>
      </div>
    </div>
  )
}
