import { NavLink, Outlet, Navigate, useLocation } from 'react-router-dom'
import { Home, CalendarDays, Plus, LineChart, User, Sparkles } from 'lucide-react'
import { useStore } from '../store'
import Logo from './Logo'

const NAV = [
  { to: '/app/beranda', label: 'Beranda', icon: Home },
  { to: '/app/rencana', label: 'Rencana', icon: CalendarDays },
  { to: '/app/catat', label: 'Catat', icon: Plus, utama: true },
  { to: '/app/progres', label: 'Progres', icon: LineChart },
  { to: '/app/profil', label: 'Profil', icon: User },
]

export default function LayoutPasien() {
  const { role, profil } = useStore()
  const loc = useLocation()
  if (role !== 'pasien') return <Navigate to="/" replace />
  if (!profil) return <Navigate to="/mulai" replace />

  return (
    <div className="min-h-dvh md:flex">
      {/* rel samping (desktop) */}
      <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col bg-ink px-4 py-6 md:flex">
        <div className="px-2"><Logo dark /></div>
        <nav className="mt-8 space-y-1">
          {NAV.map(({ to, label, icon: I, utama }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => `flex h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] font-semibold transition-colors ${isActive ? 'bg-white text-ink' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}>
              {utama ? <span className="grid h-6 w-6 place-items-center rounded-md bg-signal text-ink"><I size={16} strokeWidth={3} /></span> : <I size={20} />}
              {utama ? 'Catat hari ini' : label}
            </NavLink>
          ))}
          <NavLink to="/app/rekomendasi"
            className={({ isActive }) => `flex h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] font-semibold transition-colors ${isActive || loc.pathname.startsWith('/app/diet') ? 'bg-white text-ink' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}>
            <Sparkles size={20} /> Rekomendasi
          </NavLink>
        </nav>
        <div className="mt-auto rounded-xl bg-white/5 p-3 text-[13px] text-white/60">
          Masuk sebagai <span className="font-semibold text-white">{profil.nama}</span>
        </div>
      </aside>

      <main className="min-w-0 flex-1 pb-28 md:pb-10">
        <div className="mx-auto w-full max-w-[880px] px-4 pt-4 md:px-8 md:pt-8">
          <div className="mb-4 flex items-center justify-between md:hidden"><Logo /></div>
          <Outlet />
        </div>
      </main>

      {/* navigasi bawah (mobile) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur md:hidden" aria-label="Navigasi utama">
        <div className="mx-auto grid max-w-md grid-cols-5 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2">
          {NAV.map(({ to, label, icon: I, utama }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `flex flex-col items-center gap-0.5 text-[12px] font-semibold ${isActive ? 'text-brand' : 'text-muted'}`}>
              {utama
                ? <span className="-mt-6 grid h-14 w-14 place-items-center rounded-2xl bg-ink text-signal shadow-lg ring-4 ring-ice"><I size={26} strokeWidth={2.6} /></span>
                : <I size={22} />}
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
