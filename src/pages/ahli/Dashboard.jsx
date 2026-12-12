import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ChevronRight } from 'lucide-react'
import { useStore } from '../../store'
import { PASIEN_LAIN } from '../../data/dummy'
import { angka, persen, tglPendek, jam } from '../../lib/format'
import { statusHba1c } from '../../lib/perkeni'
import { dalamHari, rata, terakhir, persenDalamTarget } from '../../lib/statistik'
import { Panel, Tone, Judul } from '../../components/ui'

export function ringkasPasien(p) {
  const tujuh = dalamHari(p.glukosa, 7)
  const avgPuasa = rata(tujuh.filter((g) => g.jenis === 'puasa').map((g) => g.nilai))
  const alasan = []
  if (avgPuasa > 180) alasan.push('Puasa >180')
  else if (avgPuasa > 150) alasan.push('Puasa >150')
  if (p.hba1c >= 9) alasan.push(`HbA1c ${angka(p.hba1c, 1)}%`)
  if (p.patuh < 0.6) alasan.push(`Kepatuhan ${persen(p.patuh)}`)
  const risiko = alasan.length >= 2 ? 'bad' : alasan.length === 1 ? 'warn' : 'ok'
  return { ...p, avgPuasa, terakhir: terakhir(p.glukosa), dalamTarget: persenDalamTarget(tujuh), alasan, risiko }
}

export default function DashboardAhli() {
  const st = useStore()
  const pasien = useMemo(() => PASIEN_LAIN.map(ringkasPasien).sort((a, b) => ['bad', 'warn', 'ok'].indexOf(a.risiko) - ['bad', 'warn', 'ok'].indexOf(b.risiko) || b.avgPuasa - a.avgPuasa), [])
  const perhatian = pasien.filter((p) => p.risiko !== 'ok')
  const dist = st.alternatif.map((a) => ({ ...a, n: pasien.filter((p) => p.diet === a.kode).length }))
  const maks = Math.max(...dist.map((d) => d.n))
  const log = [...st.log, { id: 'x1', jenis: 'pasien', deskripsi: 'Rina Marlina mencatat gula darah puasa 201 mg/dL', t: new Date(Date.now() - 3 * 36e5).toISOString() }, { id: 'x2', jenis: 'pasien', deskripsi: 'Yuliana Putri memilih Diet Seimbang Standar', t: new Date(Date.now() - 26 * 36e5).toISOString() }]

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-[30px] font-extrabold">Pasien yang dipantau</h1>
        <p className="text-[16px] text-muted">Diurutkan dari yang paling perlu ditindaklanjuti.</p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ['Pasien aktif', pasien.length, null],
          ['Perlu perhatian', perhatian.length, 'bad'],
          ['Rata-rata kepatuhan', persen(rata(pasien.map((p) => p.patuh))), null],
          ['Gula puasa dalam target', persen(rata(pasien.map((p) => p.dalamTarget ?? 0))), null],
        ].map(([l, v, n]) => (
          <Panel key={l} className="p-4">
            <div className="text-[14px] text-muted">{l}</div>
            <div className={`num text-[30px] font-extrabold ${n === 'bad' ? 'text-bad' : ''}`}>{v}</div>
          </Panel>
        ))}
      </div>

      <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-[1fr_340px]">
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-[15px]">
              <thead className="bg-ice text-left text-[13px] text-muted">
                <tr><th className="px-4 py-3 font-semibold">Pasien</th><th className="px-3 py-3 font-semibold">Diet</th><th className="px-3 py-3 text-right font-semibold">Puasa 7 hari</th><th className="px-3 py-3 text-right font-semibold">HbA1c</th><th className="px-3 py-3 text-right font-semibold">Kepatuhan</th><th className="px-3 py-3 font-semibold">Status</th><th /></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {pasien.map((p) => {
                  const sh = statusHba1c(p.hba1c)
                  return (
                    <tr key={p.id} className="hover:bg-ice/50">
                      <td className="whitespace-nowrap px-4 py-3"><Link to={`/ahli/pasien/${p.id}`} className="font-semibold hover:text-brand">{p.nama}</Link><div className="text-[13px] text-muted">{p.jk === 'L' ? 'L' : 'P'}, {p.usia} th{p.hipertensi ? ' · hipertensi' : ''}</div></td>
                      <td className="px-3 py-3 text-[14px]">{st.alternatif.find((a) => a.kode === p.diet)?.nama}</td>
                      <td className="num px-3 py-3 text-right font-bold">{Math.round(p.avgPuasa)}</td>
                      <td className="px-3 py-3 text-right"><span className="num font-bold">{angka(p.hba1c, 1)}%</span> <span className={`ml-1 inline-block h-2 w-2 rounded-full ${sh.nada === 'ok' ? 'bg-ok' : sh.nada === 'warn' ? 'bg-warn' : 'bg-bad'}`} aria-label={sh.label} /></td>
                      <td className="num px-3 py-3 text-right">{persen(p.patuh)}</td>
                      <td className="px-3 py-3">{p.risiko === 'ok' ? <Tone nada="ok">Stabil</Tone> : <Tone nada={p.risiko}><AlertTriangle size={13} /> {p.alasan[0]}</Tone>}</td>
                      <td className="pr-3"><Link to={`/ahli/pasien/${p.id}`} aria-label={`Buka ${p.nama}`} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-ice"><ChevronRight size={18} /></Link></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel className="p-5">
            <Judul>Diet yang dijalani</Judul>
            <ul className="space-y-2.5">
              {dist.map((d) => (
                <li key={d.kode} className="text-[14px]">
                  <div className="flex justify-between"><span>{d.nama}</span><span className="num font-bold">{d.n}</span></div>
                  <div className="mt-1 h-2 rounded-full bg-ice"><div className="h-2 rounded-full bg-brand" style={{ width: `${maks ? (d.n / maks) * 100 : 0}%` }} /></div>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel className="p-5">
            <Judul>Aktivitas terbaru</Judul>
            <ul className="space-y-3">
              {log.slice(0, 6).map((l) => (
                <li key={l.id} className="text-[14px]"><div>{l.deskripsi}</div><div className="text-[13px] text-muted">{tglPendek(l.t)}, {jam(l.t)}</div></li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  )
}
