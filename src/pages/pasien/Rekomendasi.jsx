import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, Check, Minus, Pencil, FlaskConical } from 'lucide-react'
import { useStore } from '../../store'
import { rekomendasi } from '../../lib/spk'
import { angka, rupiahK, persen } from '../../lib/format'
import { pantanganEfektif } from '../../lib/plan'
import RankingHidup from '../../components/RankingHidup'
import { Btn, Panel, Tone, BarKontribusi, warnaKriteria, Judul } from '../../components/ui'

export default function Rekomendasi() {
  const st = useStore()
  const { hasil, profil } = st
  const nav = useNavigate()
  const [buka, setBuka] = useState(hasil.ranking[0].kode)

  const daftar = hasil.ranking
  const maksSkor = Math.max(...hasil.ranking.map((a) => a.skor))
  const pant = pantanganEfektif(profil)

  const pilih = (kode) => { st.pilihDiet(kode, hasil.ranking[0].kode); nav('/app/rencana') }

  return (
    <div className="space-y-6">
      <header className="rise">
        <h1 className="text-[28px] font-extrabold leading-tight md:text-[34px]">Pola diet yang paling cocok untuk {profil.nama.split(' ')[0]}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[14px]">
          <Tone nada="info">{angka(hasil.kalori.total)} kkal/hari</Tone>
          {profil.hba1c && <Tone nada="info">HbA1c {angka(profil.hba1c, 1)}%</Tone>}
          <Tone nada="info">IMT {angka(hasil.kalori.imt, 1)}</Tone>
          <Tone nada="info">Budget {rupiahK(profil.budget)}</Tone>
          {pant.map((x) => <Tone key={x} nada="mute">{x}</Tone>)}
          <Link to="/mulai" className="ml-1 inline-flex items-center gap-1 font-semibold text-brand hover:underline"><Pencil size={14} /> Ubah data</Link>
        </div>
      </header>

      {/* Bobot personal */}
      <Panel className="p-5">
        <Judul sub="Bobot dasar dari ahli gizi, lalu disesuaikan dengan kondisimu.">Yang paling dipertimbangkan untukmu</Judul>
        <BarKontribusi bagian={hasil.kriteria.map((k) => ({ kode: k.kode, nama: k.nama, nilai: k.bobot }))} tinggi={14} />
        <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {hasil.kriteria.map((k, i) => {
            const beda = k.bobot - k.dasar
            return (
              <li key={k.kode} className="flex items-center gap-2 text-[15px]">
                <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: warnaKriteria(k.kode, i) }} />
                <span className="flex-1">{k.nama}</span>
                <span className="num font-bold">{persen(k.bobot)}</span>
                <span className={`num w-12 text-right text-[13px] font-semibold ${Math.abs(beda) < 0.005 ? 'text-muted' : beda > 0 ? 'text-ok' : 'text-bad'}`}>
                  {Math.abs(beda) < 0.005 ? '±0' : `${beda > 0 ? '+' : '−'}${angka(Math.abs(beda) * 100)}`}
                </span>
              </li>
            )
          })}
        </ul>
        {hasil.alasanBobot.length > 0 && (
          <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-[15px] text-ink">
            {hasil.alasanBobot.map((a) => <li key={a.teks} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />{a.teks}</li>)}
          </ul>
        )}
      </Panel>

      {/* Ranking */}
      <section>
        <div className="mb-3">
          <h2 className="text-[19px] font-bold">Urutan rekomendasi</h2>
          <p className="text-[14px] text-muted">Skor kecocokan 0–100. Warna batang menunjukkan kriteria yang paling menyumbang skor.</p>
        </div>

        <ol className="space-y-3">
          {daftar.map((a, i) => {
            const terbuka = buka === a.kode
            const aktif = st.diet === a.kode
            return (
              <li key={a.kode} className={`overflow-hidden rounded-2xl border bg-white ${i === 0 ? 'border-ink ring-1 ring-ink' : 'border-line'}`}>
                <button className="flex w-full items-center gap-4 p-4 text-left" onClick={() => setBuka(terbuka ? null : a.kode)} aria-expanded={terbuka}>
                  <span className={`num grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[19px] font-extrabold ${i === 0 ? 'bg-ink text-signal' : 'bg-ice'}`}>{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-[17px] font-bold">{a.namaPanjang}</span>
                      {aktif && <Tone nada="ok">Diet aktif</Tone>}
                    </span>
                    <span className="mt-2 block"><BarKontribusi bagian={hasil.kriteria.map((k) => ({ kode: k.kode, nama: k.nama, nilai: a.kontribusi[k.kode] }))} total={maksSkor} tinggi={8} /></span>
                  </span>
                  <span className="text-right">
                    <span className="num block text-[22px] font-extrabold leading-none">{Math.round(a.skor * 100)}</span>
                    <span className="text-[12px] text-muted">skor</span>
                  </span>
                  <ChevronDown size={20} className={`shrink-0 text-muted transition-transform ${terbuka ? 'rotate-180' : ''}`} />
                </button>
                {terbuka && (
                  <div className="border-t border-line bg-[#FAFCFE] px-4 pb-4 pt-3">
                    <p className="text-[15px] text-muted">{a.ringkas}</p>
                    <ul className="mt-3 space-y-2 text-[15px]">
                      {a.alasan.plus.map((x) => <li key={x.kode} className="flex gap-2"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ok-soft text-ok"><Check size={13} strokeWidth={3.5} /></span>{x.teks}</li>)}
                      {a.alasan.minus.map((x) => <li key={x.kode} className="flex gap-2"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-warn-soft text-warn"><Minus size={13} strokeWidth={3.5} /></span>{x.teks}</li>)}
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {!aktif && <Btn size="sm" onClick={() => pilih(a.kode)}>Pilih diet ini</Btn>}
                      <Btn size="sm" variant="line" as={Link} to={`/app/diet/${a.kode}`}>Lihat menu & detail</Btn>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
          {hasil.kriteria.map((k, i) => <span key={k.kode} className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: warnaKriteria(k.kode, i) }} />{k.nama}</span>)}
        </div>
      </section>

      <Simulasi />

    </div>
  )
}

function Simulasi() {
  const st = useStore()
  const { profil, hasil } = st
  const [p, setP] = useState({ hba1c: profil.hba1c ?? 7, budget: profil.budget, bb: profil.bb })
  const sim = useMemo(() => rekomendasi({ ...profil, ...p, hba1c: p.hba1c }, st.kriteria, st.alternatif, st.menus), [p, profil, st.kriteria, st.alternatif, st.menus])
  const sebelum = hasil.ranking.map((a) => a.kode)
  const berubah = sim.ranking[0].kode !== sebelum[0]
  const S = ({ k, label, min, max, step, fmt }) => (
    <label key={k} className="block">
      <div className="mb-1 flex justify-between text-[15px] text-white/80"><span>{label}</span><span className="num font-bold text-white">{fmt(p[k])}</span></div>
      <input type="range" min={min} max={max} step={step} value={p[k]} onChange={(e) => setP({ ...p, [k]: +e.target.value })} className="w-full" />
    </label>
  )
  return (
    <section className="rounded-3xl bg-ink p-5 text-white md:p-6">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-signal"><FlaskConical size={20} /></span>
        <div>
          <h2 className="text-[19px] font-bold">Coba ubah</h2>
          <p className="text-[14px] text-white/60">Bagaimana jika HbA1c turun, budget naik, atau berat badan berkurang? Data aslimu tidak berubah.</p>
        </div>
      </div>
      <div className="mt-5 grid gap-6 md:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          {S({ k: 'hba1c', label: 'HbA1c', min: 5.5, max: 12, step: 0.1, fmt: (v) => `${angka(v, 1)}%` })}
          {S({ k: 'budget', label: 'Budget per hari', min: 20000, max: 100000, step: 5000, fmt: rupiahK })}
          {S({ k: 'bb', label: 'Berat badan', min: 40, max: 130, step: 1, fmt: (v) => `${v} kg` })}
          <div className="flex items-center gap-3 pt-1">
            <button className="text-[14px] font-semibold text-signal hover:underline" onClick={() => setP({ hba1c: profil.hba1c ?? 7, budget: profil.budget, bb: profil.bb })}>Kembalikan ke data asli</button>
          </div>
          <p className="rounded-xl bg-white/[.06] p-3 text-[14px] text-white/80">
            {berubah ? <>Dengan perubahan ini, <b className="text-white">{sim.ranking[0].nama}</b> naik ke peringkat pertama.</> : <>Peringkat pertama tetap <b className="text-white">{sim.ranking[0].nama}</b>.</>} Kebutuhan kalori: {angka(sim.kalori.total)} kkal.
          </p>
        </div>
        <RankingHidup ranking={sim.ranking} dark sebelum={sebelum} tinggi={52} />
      </div>
    </section>
  )
}
