import { useMemo, useState } from 'react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceArea, BarChart, Bar } from 'recharts'
import { useStore } from '../../store'
import { angka, persen, isoHari } from '../../lib/format'
import { dalamHari, rata, estimasiA1c, persenDalamTarget, kepatuhan, seriHarian } from '../../lib/statistik'
import { Panel, Segmented, Tone } from '../../components/ui'

const BIRU = '#257de0', ORANYE = '#f47230'
const sumbu = { fontSize: 12, fill: '#5B6B82' }

function Tip({ active, payload, label, unit = 'mg/dL' }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 text-[13px] shadow-lg">
      <div className="mb-1 font-semibold">{label}</div>
      {payload.filter((p) => p.value != null).map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: p.color }} />{p.name}: <b className="num">{typeof p.value === 'number' ? angka(p.value, p.value % 1 ? 1 : 0) : p.value}</b> {unit}</div>
      ))}
    </div>
  )
}

export default function Progres() {
  const st = useStore()
  const [rentang, setRentang] = useState(14)
  const seri = useMemo(() => seriHarian(st.glukosa, rentang), [st.glukosa, rentang])
  const data = dalamHari(st.glukosa, rentang)
  const puasa = data.filter((g) => g.jenis === 'puasa').map((g) => g.nilai)
  const sebelum = dalamHari(st.glukosa, rentang * 2).filter((g) => g.jenis === 'puasa' && !data.includes(g)).map((g) => g.nilai)
  const avgAll = rata(data.map((g) => g.nilai))
  const a1c = estimasiA1c(rata(dalamHari(st.glukosa, 90).map((g) => g.nilai)))
  const pt = persenDalamTarget(data)
  const beda = rata(puasa) && rata(sebelum) ? rata(puasa) - rata(sebelum) : null
  const patuh = kepatuhan(st.makan, 14)

  const makanSeri = useMemo(() => Array.from({ length: 14 }, (_, k) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - k))
    const m = st.makan[isoHari(d)] ?? {}
    return { tgl: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }), jumlah: Object.values(m).filter(Boolean).length }
  }), [st.makan])
  const beratSeri = [...st.berat].sort((a, b) => new Date(a.t) - new Date(b.t)).map((b) => ({ tgl: new Date(b.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }), kg: b.nilai }))

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-[28px] font-extrabold">Progres</h1>
        <Segmented value={rentang} onChange={setRentang} options={[{ value: 7, label: '7 hari' }, { value: 14, label: '14 hari' }, { value: 30, label: '30 hari' }]} />
      </header>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Panel className="p-4"><div className="text-[13px] text-muted">Rata-rata puasa</div><div className="num text-[26px] font-extrabold">{puasa.length ? Math.round(rata(puasa)) : '—'}</div>
          {beda != null && <div className={`num text-[13px] font-semibold ${beda < 0 ? 'text-ok' : 'text-bad'}`}>{beda < 0 ? '▼' : '▲'} {Math.abs(Math.round(beda))} dari periode sebelumnya</div>}</Panel>
        <Panel className="p-4"><div className="text-[13px] text-muted">Dalam target</div><div className="num text-[26px] font-extrabold">{pt != null ? persen(pt) : '—'}</div><div className="text-[13px] text-muted">dari {data.length} pengukuran</div></Panel>
        <Panel className="p-4"><div className="text-[13px] text-muted">Perkiraan HbA1c</div><div className="num text-[26px] font-extrabold">{a1c ? `${angka(a1c, 1)}%` : '—'}</div><div className="text-[13px] text-muted">dari rata-rata glukosa 90 hari</div></Panel>
        <Panel className="p-4"><div className="text-[13px] text-muted">Kepatuhan makan</div><div className="num text-[26px] font-extrabold">{patuh != null ? persen(patuh) : '—'}</div><div className="text-[13px] text-muted">14 hari terakhir</div></Panel>
      </div>

      <Panel className="p-5">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[18px] font-bold">Gula darah harian</h2>
          <div className="flex gap-4 text-[13px]">
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded" style={{ background: BIRU }} />Puasa</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded" style={{ background: ORANYE }} />2 jam setelah makan</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-3 w-4 rounded-sm bg-ok/15" />Target puasa 80–130</span>
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer>
            <LineChart data={seri} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="#E4EAF2" vertical={false} />
              <ReferenceArea y1={80} y2={130} fill="#0E9F8A" fillOpacity={0.1} />
              <XAxis dataKey="tgl" tick={sumbu} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={18} />
              <YAxis domain={[60, 280]} tick={sumbu} tickLine={false} axisLine={false} />
              <Tooltip content={<Tip />} cursor={{ stroke: '#5B6B82', strokeDasharray: '3 3' }} />
              <Line type="monotone" dataKey="puasa" name="Puasa" stroke={BIRU} strokeWidth={2} dot={{ r: 3, strokeWidth: 2, fill: '#fff' }} connectNulls />
              <Line type="monotone" dataKey="pp" name="2 jam setelah makan" stroke={ORANYE} strokeWidth={2} dot={{ r: 3, strokeWidth: 2, fill: '#fff' }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-[14px]">
          {beda != null && beda < -3 && <><Tone nada="ok">Membaik</Tone> Gula darah puasamu turun rata-rata {Math.abs(Math.round(beda))} mg/dL dibanding periode sebelumnya.</>}
          {beda != null && beda > 3 && <><Tone nada="warn">Naik</Tone> Gula darah puasamu naik {Math.round(beda)} mg/dL. Cek lagi porsi nasi dan camilan malam.</>}
          {(beda == null || Math.abs(beda) <= 3) && <span className="text-muted">Rata-rata semua pengukuran {avgAll ? Math.round(avgAll) : '—'} mg/dL.</span>}
        </p>
      </Panel>

      <div className="grid gap-5 [&>*]:min-w-0 md:grid-cols-2">
        <Panel className="p-5">
          <h2 className="mb-2 text-[18px] font-bold">Berat badan</h2>
          <div className="h-48">
            <ResponsiveContainer>
              <LineChart data={beratSeri} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#E4EAF2" vertical={false} />
                <XAxis dataKey="tgl" tick={sumbu} tickLine={false} axisLine={false} minTickGap={18} />
                <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={sumbu} tickLine={false} axisLine={false} tickFormatter={(v) => Math.round(v)} />
                <Tooltip content={<Tip unit="kg" />} />
                <Line type="monotone" dataKey="kg" name="Berat" stroke={BIRU} strokeWidth={2} dot={{ r: 3, strokeWidth: 2, fill: '#fff' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel className="p-5">
          <h2 className="mb-2 text-[18px] font-bold">Makan sesuai rencana</h2>
          <div className="h-48">
            <ResponsiveContainer>
              <BarChart data={makanSeri} margin={{ top: 10, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="#E4EAF2" vertical={false} />
                <XAxis dataKey="tgl" tick={sumbu} tickLine={false} axisLine={false} minTickGap={18} />
                <YAxis domain={[0, 4]} ticks={[0, 2, 4]} tick={sumbu} tickLine={false} axisLine={false} />
                <Tooltip content={<Tip unit="dari 4 waktu makan" />} cursor={{ fill: '#EEF3F9' }} />
                <Bar dataKey="jumlah" name="Dimakan" fill={BIRU} radius={[4, 4, 0, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
    </div>
  )
}
