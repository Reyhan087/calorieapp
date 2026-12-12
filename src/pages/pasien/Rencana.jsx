import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBasket, Repeat2, Check } from 'lucide-react'
import { useStore } from '../../store'
import { HARI, hariIni, angka, rupiahK } from '../../lib/format'
import { URUTAN_WAKTU, kandidat, pantanganEfektif, waktuLabel } from '../../lib/plan'
import MenuBaris from '../../components/MenuBaris'
import BelumAdaDiet from '../../components/BelumAdaDiet'
import { Btn, Panel, Sheet, Tone } from '../../components/ui'

export default function Rencana() {
  const st = useStore()
  const [d, setD] = useState(hariIni())
  const [tukar, setTukar] = useState(null)
  if (!st.rencana) return <BelumAdaDiet />
  const r = st.rencana
  const alt = st.alternatif.find((a) => a.kode === st.diet)
  const target = st.hasil.kalori.total
  const h = r.hari[d]
  const pct = Math.min(1.2, h.kalori / target)

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-extrabold leading-tight">Rencana makan minggu ini</h1>
          <p className="mt-1 text-[15px] text-muted">{alt.namaPanjang} · porsi disesuaikan ke {angka(target)} kkal{r.porsi !== 1 && ` (×${angka(r.porsi, 2)})`}</p>
        </div>
        <Btn as={Link} to="/app/belanja" variant="ink"><ShoppingBasket size={18} /> Daftar belanja</Btn>
      </header>

      <div className="-mx-4 overflow-x-auto px-4">
        <div role="tablist" className="flex gap-2">
          {HARI.map((nama, i) => (
            <button key={nama} role="tab" aria-selected={d === i} onClick={() => setD(i)}
              className={`flex h-16 w-[68px] shrink-0 flex-col items-center justify-center rounded-xl border text-[14px] font-semibold ${d === i ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}>
              <span>{nama.slice(0, 3)}</span>
              <span className={`num text-[12px] ${d === i ? 'text-signal' : 'text-muted'}`}>{i === hariIni() ? 'Hari ini' : `${angka(r.hari[i].kalori)}`}</span>
            </button>
          ))}
        </div>
      </div>

      <Panel className="p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-[14px] font-semibold text-muted">{HARI[d]}</div>
            <div className="num text-[28px] font-extrabold leading-tight">{angka(h.kalori)} <span className="text-[16px] font-semibold text-muted">/ {angka(target)} kkal</span></div>
          </div>
          <div className="text-right"><div className="text-[14px] text-muted">Biaya hari ini</div><div className="num text-[20px] font-bold">{rupiahK(h.harga)}</div></div>
        </div>
        <div className="mt-3 h-2.5 rounded-full bg-ice">
          <div className={`h-2.5 rounded-full ${Math.abs(1 - pct) <= 0.1 ? 'bg-ok' : 'bg-warn'}`} style={{ width: `${Math.min(100, pct * 100)}%` }} />
        </div>
        <p className="mt-2 text-[13px] text-muted">{Math.abs(1 - pct) <= 0.1 ? 'Kalori hari ini sesuai target (±10%).' : 'Kalori hari ini agak jauh dari target. Coba tukar salah satu menu.'} Budget harianmu {rupiahK(st.profil.budget)}.</p>

        <div className="mt-2 divide-y divide-line">
          {URUTAN_WAKTU.map((w) => {
            const s = h.slot[w]
            if (!s.menu) return null
            return <MenuBaris key={w} menu={s.menu} waktu={w} porsi={r.porsi} pengganti={s.pengganti}
              kanan={<button onClick={() => setTukar({ key: s.key, w, aktif: s.menu.id })} aria-label={`Tukar ${waktuLabel(w).toLowerCase()}`} className="flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[14px] font-semibold hover:border-brand hover:text-brand"><Repeat2 size={16} /><span className="hidden sm:inline">Tukar</span></button>} />
          })}
        </div>
      </Panel>

      <Sheet open={!!tukar} onClose={() => setTukar(null)} title={tukar ? `Tukar ${waktuLabel(tukar.w).toLowerCase()}` : ''}>
        {tukar && (() => {
          const { list, pengganti } = kandidat(st.menus, st.diet, tukar.w, pantanganEfektif(st.profil))
          return (
            <>
              {pengganti && <p className="mb-3"><Tone nada="warn">Tidak ada menu {alt.nama} yang aman dari pantanganmu, jadi ditampilkan menu pengganti.</Tone></p>}
              <ul className="divide-y divide-line">
                {list.map((m) => (
                  <li key={m.id}>
                    <button onClick={() => { st.tukarMenu(tukar.key, m.id); setTukar(null) }} className="flex w-full items-center gap-3 py-3 text-left hover:text-brand">
                      <span className="min-w-0 flex-1">
                        <span className="block font-display font-bold">{m.nama}</span>
                        <span className="num text-[13px] text-muted">{Math.round(m.kalori * r.porsi)} kkal · IG {m.ig} · {rupiahK(m.harga * r.porsi)} · {m.menit} menit</span>
                      </span>
                      {m.id === tukar.aktif && <Check size={20} className="text-ok" strokeWidth={3} />}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )
        })()}
      </Sheet>
    </div>
  )
}
