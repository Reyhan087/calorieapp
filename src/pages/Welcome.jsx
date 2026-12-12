import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Stethoscope, ArrowRight, PlayCircle } from 'lucide-react'
import { useStore } from '../store'
import { rekomendasi } from '../lib/spk'
import { PROFIL_DEMO } from '../data/dummy'
import { rupiahK, angka } from '../lib/format'
import { statusHba1c } from '../lib/perkeni'
import Logo from '../components/Logo'
import RankingHidup from '../components/RankingHidup'
import { Btn, Tone } from '../components/ui'

export default function Welcome() {
  const st = useStore()
  const nav = useNavigate()
  const [hba1c, setHba1c] = useState(8.4)
  const [budget, setBudget] = useState(40000)
  const hasil = useMemo(
    () => rekomendasi({ ...PROFIL_DEMO, hba1c, budget }, st.kriteria, st.alternatif, st.menus),
    [hba1c, budget, st.kriteria, st.alternatif, st.menus],
  )
  const dasar = useMemo(() => rekomendasi(PROFIL_DEMO, st.kriteria, st.alternatif, st.menus).ranking.map((a) => a.kode), [st.kriteria, st.alternatif, st.menus])
  const sH = statusHba1c(hba1c)

  return (
    <div className="min-h-dvh bg-ink text-white">
      <header className="mx-auto flex max-w-[1180px] items-center justify-between px-5 py-5 md:px-8">
        <Logo dark />
        <button onClick={() => { st.masukAhli(); nav('/ahli') }} className="flex items-center gap-2 rounded-[10px] px-3 py-2 text-[15px] font-semibold text-white/80 hover:bg-white/10 hover:text-white">
          <Stethoscope size={18} /> Masuk sebagai ahli gizi
        </button>
      </header>

      <main className="mx-auto grid max-w-[1180px] gap-10 px-5 pb-16 pt-6 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-14">
        <section className="rise">
          <h1 className="max-w-[15ch] text-[40px] font-extrabold leading-[1.05] md:text-[56px]">Diet diabetes yang dihitung untuk tubuhmu.</h1>
          <p className="mt-5 max-w-[52ch] text-[18px] leading-relaxed text-white/75">
            Calorie membandingkan lima pola diet memakai HbA1c, IMT, kebutuhan kalori PERKENI, budget dan pantanganmu. Hasilnya rencana menu lokal seminggu, daftar belanja, dan catatan gula darah harian.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Btn size="lg" variant="signal" onClick={() => { st.pasienBaru(); nav('/mulai') }}>Isi profil kesehatan <ArrowRight size={18} /></Btn>
            <Btn size="lg" variant="onDark" onClick={() => { st.masukDemo(); nav('/app/beranda') }}><PlayCircle size={18} /> Coba akun demo</Btn>
          </div>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-6">
            {[['5', 'pola diet dibandingkan'], ['6', 'kriteria gizi'], ['30', 'menu lokal + harga']].map(([n, l]) => (
              <div key={l}><dt className="num text-[30px] font-extrabold text-signal">{n}</dt><dd className="text-[14px] text-white/60">{l}</dd></div>
            ))}
          </dl>
        </section>

        <section aria-label="Coba simulasi rekomendasi" className="rise rounded-3xl bg-ink-2 p-5 ring-1 ring-white/10 md:p-7" style={{ animationDelay: '.1s' }}>
          <h2 className="text-[20px] font-bold">Geser, lalu lihat urutannya berubah</h2>
          <p className="mt-1 text-[15px] text-white/60">Pasien contoh: laki-laki 52 tahun, 82 kg, 168 cm, suka nasi.</p>

          <div className="mt-6 space-y-5">
            <label className="block">
              <div className="mb-2 flex items-center justify-between text-[15px]">
                <span className="font-semibold">HbA1c</span>
                <span className="flex items-center gap-2"><Tone nada={sH.nada}>{sH.label}</Tone><span className="num w-14 text-right text-[18px] font-bold">{angka(hba1c, 1)}%</span></span>
              </div>
              <input type="range" min="5.5" max="12" step="0.1" value={hba1c} onChange={(e) => setHba1c(+e.target.value)} className="w-full" />
            </label>
            <label className="block">
              <div className="mb-2 flex items-center justify-between text-[15px]">
                <span className="font-semibold">Budget makan per hari</span>
                <span className="num text-[18px] font-bold">{rupiahK(budget)}</span>
              </div>
              <input type="range" min="20000" max="100000" step="5000" value={budget} onChange={(e) => setBudget(+e.target.value)} className="w-full" />
            </label>
          </div>

          <div className="mt-6"><RankingHidup ranking={hasil.ranking} dark sebelum={dasar} tinggi={54} /></div>
          <p className="mt-4 text-[13px] text-white/50">Skor kecocokan 0–100. Kebutuhan kalori pasien ini {angka(hasil.kalori.total)} kkal/hari.</p>
        </section>
      </main>
    </div>
  )
}
