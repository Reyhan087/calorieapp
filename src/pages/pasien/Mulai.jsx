import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { useStore } from '../../store'
import { PREFERENSI, PANTANGAN } from '../../data/kriteria'
import { AKTIVITAS } from '../../lib/perkeni'
import { rupiahK } from '../../lib/format'
import Logo from '../../components/Logo'
import KartuKesehatan from '../../components/KartuKesehatan'
import { Btn, Chip, Field, inputCls, Toggle } from '../../components/ui'

const LANGKAH = ['Data diri', 'Kondisi kesehatan', 'Makanan & budget']
const KOSONG = { nama: '', jk: 'L', usia: '', bb: '', tb: '', aktivitas: 'sedang', gdp: '', hba1c: '', hipertensi: false, budget: 40000, preferensi: [], pantangan: [] }

export default function Mulai() {
  const st = useStore()
  const nav = useNavigate()
  const [p, setP] = useState(() => ({ ...KOSONG, ...(st.profil ?? {}) }))
  const [step, setStep] = useState(0)
  const [hitung, setHitung] = useState(false)
  const [coba, setCoba] = useState(false)
  useEffect(() => { if (!st.role) st.set({ role: 'pasien' }) }, []) // eslint-disable-line

  const ubah = (k) => (e) => setP({ ...p, [k]: e.target.value === '' ? '' : e.target.type === 'number' ? +e.target.value : e.target.value })
  const toggle = (k, v) => setP({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] })

  const err = {
    nama: !p.nama.trim() && 'Isi namamu',
    usia: !(p.usia >= 18 && p.usia <= 100) && 'Usia 18–100 tahun',
    bb: !(p.bb >= 20 && p.bb <= 300) && 'Berat 20–300 kg',
    tb: !(p.tb >= 100 && p.tb <= 250) && 'Tinggi 100–250 cm',
    gula: !(p.gdp || p.hba1c) && 'Isi minimal salah satu: gula darah puasa atau HbA1c',
    gdp: p.gdp && !(p.gdp >= 40 && p.gdp <= 600) && 'Gula darah 40–600 mg/dL',
    hba1c: p.hba1c && !(p.hba1c >= 3 && p.hba1c <= 20) && 'HbA1c 3–20%',
  }
  const errStep = [['nama', 'usia', 'bb', 'tb'], ['gula', 'gdp', 'hba1c'], []][step].filter((k) => err[k])
  const tampil = (k) => coba && err[k]

  const lanjut = () => {
    if (errStep.length) { setCoba(true); return }
    setCoba(false)
    if (step < 2) return setStep(step + 1)
    st.simpanProfil({ ...p, nama: p.nama.trim(), gdp: p.gdp || null, hba1c: p.hba1c || null })
    setHitung(true)
    setTimeout(() => nav('/app/rekomendasi'), 1600)
  }

  if (hitung) return <Memproses />

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1080px] items-center justify-between px-5 py-4">
          <Logo />
          <span className="text-[14px] font-semibold text-muted">Langkah {step + 1} dari 3</span>
        </div>
        <div className="mx-auto flex max-w-[1080px] gap-1.5 px-5 pb-3">
          {LANGKAH.map((l, i) => <div key={l} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-brand' : 'bg-line'}`} />)}
        </div>
      </header>

      <div className="mx-auto grid max-w-[1080px] gap-8 px-5 py-8 lg:grid-cols-[1fr_360px]">
        <section className="rise" key={step}>
          <h1 className="text-[28px] font-extrabold md:text-[32px]">{LANGKAH[step]}</h1>
          <p className="mt-1 text-[16px] text-muted">{[
            'Dipakai untuk menghitung berat ideal dan kebutuhan kalori.',
            'Menentukan seberapa ketat kriteria gula diberi bobot.',
            'Menentukan harga, menu yang muncul, dan menu yang disembunyikan.',
          ][step]}</p>

          <div className="mt-7 space-y-5">
            {step === 0 && (<>
              <Field label="Nama" error={tampil('nama')}><input className={inputCls} value={p.nama} onChange={ubah('nama')} placeholder="Nama panggilan" autoComplete="given-name" /></Field>
              <div>
                <span className="mb-1.5 block text-[14px] font-semibold">Jenis kelamin</span>
                <div className="grid grid-cols-2 gap-2">
                  {[['L', 'Laki-laki'], ['P', 'Perempuan']].map(([v, l]) => (
                    <button key={v} type="button" onClick={() => setP({ ...p, jk: v })} aria-pressed={p.jk === v}
                      className={`h-11 rounded-[10px] border text-[15px] font-semibold ${p.jk === v ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-white'}`}>{l}</button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Usia" unit="th" error={tampil('usia')}><input type="number" inputMode="numeric" className={inputCls} value={p.usia} onChange={ubah('usia')} placeholder="52" /></Field>
                <Field label="Berat" unit="kg" error={tampil('bb')}><input type="number" inputMode="decimal" className={inputCls} value={p.bb} onChange={ubah('bb')} placeholder="70" /></Field>
                <Field label="Tinggi" unit="cm" error={tampil('tb')}><input type="number" inputMode="numeric" className={inputCls} value={p.tb} onChange={ubah('tb')} placeholder="165" /></Field>
              </div>
              <div>
                <span className="mb-1.5 block text-[14px] font-semibold">Aktivitas harian</span>
                <div className="space-y-2">
                  {Object.entries(AKTIVITAS).map(([k, a]) => (
                    <button key={k} type="button" onClick={() => setP({ ...p, aktivitas: k })} aria-pressed={p.aktivitas === k}
                      className={`flex w-full items-center gap-3 rounded-[12px] border px-4 py-3 text-left ${p.aktivitas === k ? 'border-brand bg-brand-soft' : 'border-line bg-white'}`}>
                      <span className={`grid h-5 w-5 place-items-center rounded-full border-2 ${p.aktivitas === k ? 'border-brand bg-brand text-white' : 'border-line'}`}>{p.aktivitas === k && <Check size={12} strokeWidth={4} />}</span>
                      <span><span className="block font-semibold">{a.label}</span><span className="text-[14px] text-muted">{a.ket}</span></span>
                    </button>
                  ))}
                </div>
              </div>
            </>)}

            {step === 1 && (<>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Gula darah puasa" unit="mg/dL" hint="Target PERKENI 80–130" error={tampil('gdp')}><input type="number" inputMode="numeric" className={inputCls} value={p.gdp ?? ''} onChange={ubah('gdp')} placeholder="140" /></Field>
                <Field label="HbA1c" unit="%" hint="Target di bawah 7%" error={tampil('hba1c')}><input type="number" inputMode="decimal" step="0.1" className={inputCls} value={p.hba1c ?? ''} onChange={ubah('hba1c')} placeholder="7,5" /></Field>
              </div>
              {tampil('gula') && <p className="text-[14px] text-bad">{err.gula}</p>}
              <div className="flex items-center justify-between gap-4 rounded-[12px] border border-line bg-white px-4 py-3">
                <span><span className="block font-semibold">Punya hipertensi</span><span className="text-[14px] text-muted">Diet rendah garam akan lebih diutamakan</span></span>
                <Toggle on={p.hipertensi} onChange={() => setP({ ...p, hipertensi: !p.hipertensi })} label="Punya hipertensi" />
              </div>
            </>)}

            {step === 2 && (<>
              <div className="rounded-[12px] border border-line bg-white px-4 py-4">
                <div className="flex items-center justify-between"><span className="font-semibold">Budget makan per hari</span><span className="num text-[20px] font-bold text-brand">{rupiahK(p.budget)}</span></div>
                <input type="range" min="20000" max="100000" step="5000" value={p.budget} onChange={(e) => setP({ ...p, budget: +e.target.value })} className="mt-3 w-full" aria-label="Budget makan per hari" />
                <div className="mt-1 flex justify-between text-[13px] text-muted"><span>Rp20rb</span><span>Rp100rb</span></div>
              </div>
              <div>
                <span className="mb-2 block text-[14px] font-semibold">Yang kamu suka</span>
                <div className="flex flex-wrap gap-2">{PREFERENSI.map((x) => <Chip key={x} aktif={p.preferensi.includes(x)} onClick={() => toggle('preferensi', x)}>{x}</Chip>)}</div>
              </div>
              <div>
                <span className="mb-2 block text-[14px] font-semibold">Pantangan</span>
                <div className="flex flex-wrap gap-2">{PANTANGAN.map((x) => <Chip key={x} aktif={p.pantangan.includes(x)} onClick={() => toggle('pantangan', x)}>{x}</Chip>)}</div>
                <p className="mt-2 text-[13px] text-muted">Menu yang mengandung pantanganmu tidak akan muncul di rencana makan.</p>
              </div>
            </>)}
          </div>

          <div className="mt-8 flex gap-3">
            <Btn variant="line" onClick={() => (step ? setStep(step - 1) : nav(st.profil ? '/app/profil' : '/'))}><ArrowLeft size={18} /> Kembali</Btn>
            <Btn className="flex-1 sm:flex-none sm:px-8" onClick={lanjut}>{step < 2 ? 'Lanjut' : 'Hitung rekomendasi'}</Btn>
          </div>
        </section>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <KartuKesehatan p={p} />
        </aside>
      </div>
    </div>
  )
}

function Memproses() {
  const [i, setI] = useState(0)
  const teks = ['Menghitung kebutuhan kalori', 'Menyesuaikan bobot kriteria', 'Menyusun matriks dari menu & harga', 'Mengurutkan pola diet yang paling cocok']
  useEffect(() => { const t = setInterval(() => setI((x) => Math.min(x + 1, teks.length - 1)), 380); return () => clearInterval(t) }, []) // eslint-disable-line
  return (
    <div className="grid min-h-dvh place-items-center bg-ink px-6 text-white">
      <div className="w-full max-w-sm">
        <Logo dark />
        <ul className="mt-8 space-y-3">
          {teks.map((t, k) => (
            <li key={t} className={`flex items-center gap-3 text-[17px] transition-opacity ${k <= i ? 'opacity-100' : 'opacity-30'}`}>
              <span className={`grid h-6 w-6 place-items-center rounded-full ${k < i ? 'bg-signal text-ink' : 'border-2 border-white/40'}`}>{k < i && <Check size={14} strokeWidth={3.5} />}</span>{t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
