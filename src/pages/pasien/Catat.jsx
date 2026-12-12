import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { useStore } from '../../store'
import { statusGula } from '../../lib/perkeni'
import { isoHari, hariIni, angka } from '../../lib/format'
import { URUTAN_WAKTU, waktuLabel } from '../../lib/plan'
import GaugeGula from '../../components/GaugeGula'
import { IkonWaktu } from '../../components/MenuBaris'
import { Btn, Panel, Segmented, Tone, Toast } from '../../components/ui'

const JENIS = [
  { value: 'puasa', label: 'Puasa', ket: 'Pagi, belum makan 8 jam', target: '80–130' },
  { value: '2jpp', label: '2 jam setelah makan', ket: 'Dua jam sejak suapan pertama', target: 'di bawah 180' },
  { value: 'sewaktu', label: 'Sewaktu', ket: 'Kapan saja', target: 'di bawah 180' },
]

const sekarangLokal = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16) }

export default function Catat() {
  const st = useStore()
  const nav = useNavigate()
  const [tab, setTab] = useState('gula')
  const [jenis, setJenis] = useState(new Date().getHours() < 10 ? 'puasa' : '2jpp')
  const [nilai, setNilai] = useState('')
  const [waktu, setWaktu] = useState(sekarangLokal())
  const [bb, setBb] = useState(st.profil.bb)
  const [toast, setToast] = useState('')
  const n = +nilai
  const valid = n >= 20 && n <= 600
  const sg = valid ? statusGula(n, jenis === 'puasa' ? 'puasa' : 'pp') : null
  const j = JENIS.find((x) => x.value === jenis)

  const simpanGula = () => {
    st.tambahGlukosa({ jenis, nilai: n, t: new Date(waktu).toISOString() })
    setToast('Gula darah tersimpan')
    setTimeout(() => nav('/app/beranda'), 700)
  }
  const simpanBerat = () => {
    st.tambahBerat({ nilai: +bb, t: new Date().toISOString() })
    setToast('Berat badan tersimpan')
    setTimeout(() => nav('/app/progres'), 700)
  }

  const hariKey = isoHari(new Date())
  const h = st.rencana?.hari[hariIni()]

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="text-[28px] font-extrabold">Catat hari ini</h1>
      <Segmented value={tab} onChange={setTab} options={[{ value: 'gula', label: 'Gula darah' }, { value: 'makan', label: 'Makan' }, { value: 'berat', label: 'Berat badan' }]} />

      {tab === 'gula' && (
        <Panel className="space-y-5 p-5">
          <div className="space-y-2">
            {JENIS.map((x) => (
              <button key={x.value} onClick={() => setJenis(x.value)} aria-pressed={jenis === x.value}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left ${jenis === x.value ? 'border-brand bg-brand-soft' : 'border-line'}`}>
                <span><span className="block font-semibold">{x.label}</span><span className="text-[14px] text-muted">{x.ket}</span></span>
                <span className="text-[13px] text-muted">target {x.target}</span>
              </button>
            ))}
          </div>
          <label className="block">
            <span className="mb-1 block text-[14px] font-semibold">Hasil glukometer</span>
            <div className="flex items-baseline gap-2 border-b-2 border-line focus-within:border-brand">
              <input type="number" inputMode="numeric" autoFocus value={nilai} onChange={(e) => setNilai(e.target.value)} placeholder="0"
                className="num w-full bg-transparent py-1 text-[56px] font-extrabold outline-none placeholder:text-line" aria-label="Gula darah dalam mg/dL" />
              <span className="text-[18px] text-muted">mg/dL</span>
            </div>
          </label>
          {sg && (
            <div className="rise space-y-3">
              <GaugeGula nilai={n} jenis={jenis === 'puasa' ? 'puasa' : 'pp'} />
              <p className="flex flex-wrap items-center gap-2 text-[15px]"><Tone nada={sg.nada}>{sg.label}</Tone>
                {sg.nada === 'bad' && n < 70 && 'Segera makan 15 gram gula (misal 3 sdm gula di air) dan cek lagi 15 menit kemudian.'}
                {sg.nada === 'bad' && n >= 70 && 'Jauh di atas target. Hubungi dokter bila berulang atau ada keluhan.'}
                {sg.nada === 'warn' && 'Sedikit di atas target. Perhatikan porsi karbohidrat makan berikutnya.'}
                {sg.nada === 'ok' && 'Pertahankan pola makanmu.'}
              </p>
            </div>
          )}
          <label className="block">
            <span className="mb-1 block text-[14px] font-semibold">Waktu pengukuran</span>
            <input type="datetime-local" value={waktu} onChange={(e) => setWaktu(e.target.value)} className="h-11 w-full rounded-[10px] border border-line px-3" />
          </label>
          <Btn className="w-full" size="lg" disabled={!valid} onClick={simpanGula}>Simpan gula darah</Btn>
        </Panel>
      )}

      {tab === 'makan' && (
        <Panel className="p-5">
          {!h ? <p className="text-[15px] text-muted">Belum ada rencana makan. <Link to="/app/rekomendasi" className="font-semibold text-brand">Pilih diet dulu</Link>.</p> : (
            <>
              <p className="text-[15px] text-muted">Centang menu yang sudah kamu makan hari ini.</p>
              <ul className="mt-2 divide-y divide-line">
                {URUTAN_WAKTU.map((w) => {
                  const m = h.slot[w].menu; const cek = !!st.makan[hariKey]?.[w]
                  return m && (
                    <li key={w}>
                      <button onClick={() => st.cekMakan(hariKey, w)} aria-pressed={cek} className="flex w-full items-center gap-3 py-3 text-left">
                        <IkonWaktu w={w} />
                        <span className="min-w-0 flex-1"><span className="block text-[13px] font-semibold text-muted">{waktuLabel(w)}</span><span className="block truncate font-display font-bold">{m.nama}</span></span>
                        <span className={`grid h-9 w-9 place-items-center rounded-full border-2 ${cek ? 'border-ok bg-ok text-white' : 'border-line text-transparent'}`}><Check size={18} strokeWidth={3.5} /></span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </Panel>
      )}

      {tab === 'berat' && (
        <Panel className="space-y-5 p-5">
          <label className="block">
            <span className="mb-1 block text-[14px] font-semibold">Berat badan pagi ini</span>
            <div className="flex items-baseline gap-2 border-b-2 border-line focus-within:border-brand">
              <input type="number" inputMode="decimal" step="0.1" value={bb} onChange={(e) => setBb(e.target.value)} className="num w-full bg-transparent py-1 text-[56px] font-extrabold outline-none" aria-label="Berat badan dalam kg" />
              <span className="text-[18px] text-muted">kg</span>
            </div>
          </label>
          <p className="text-[14px] text-muted">Catatan terakhir {angka(st.profil.bb, 1)} kg. Kebutuhan kalori akan dihitung ulang dari berat baru.</p>
          <Btn className="w-full" size="lg" disabled={!(bb >= 20 && bb <= 300)} onClick={simpanBerat}>Simpan berat badan</Btn>
        </Panel>
      )}
      <Toast pesan={toast} />
    </div>
  )
}
