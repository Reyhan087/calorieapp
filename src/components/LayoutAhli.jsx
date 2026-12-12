import { NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom'
import { LayoutDashboard, SlidersHorizontal, Layers, UtensilsCrossed, LogOut } from 'lucide-react'
import { useStore } from '../store'
import Logo from './Logo'

const NAV = [
  { to: '/ahli', label: 'Pasien', icon: LayoutDashboard, end: true },
  { to: '/ahli/kriteria', label: 'Kriteria & bobot', icon: SlidersHorizontal },
  { to: '/ahli/alternatif', label: 'Alternatif diet', icon: Layers },
  { to: '/ahli/menu', label: 'Menu & harga', icon: UtensilsCrossed },
]

export default function LayoutAhli() {
  const { role, keluar } = useStore()
  const nav = useNavigate()
  if (role !== 'ahli') return <Navigate to="/" replace />
  return (
    <div className="min-h-dvh lg:flex">
      <aside className="flex items-center gap-2 overflow-x-auto bg-ink px-4 py-3 lg:sticky lg:top-0 lg:h-dvh lg:w-[256px] lg:shrink-0 lg:flex-col lg:items-stretch lg:gap-0 lg:px-4 lg:py-6">
        <div className="shrink-0 px-2"><Logo dark /><div className="mt-1 hidden text-[13px] text-white/50 lg:block">Panel ahli gizi</div></div>
        <nav className="flex gap-1 lg:mt-8 lg:flex-col">
          {NAV.map(({ to, label, icon: I, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `flex h-10 shrink-0 items-center gap-3 rounded-[10px] px-3 text-[15px] font-semibold ${isActive ? 'bg-white text-ink' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}>
              <I size={19} /> <span className="whitespace-nowrap">{label}</span>
            </NavLink>
          ))}
        </nav>
        <button onClick={() => { keluar(); nav('/') }} className="ml-auto flex h-10 shrink-0 items-center gap-2 rounded-[10px] px-3 text-[15px] font-semibold text-white/70 hover:text-white lg:ml-0 lg:mt-auto">
          <LogOut size={18} /> Keluar
        </button>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-[1180px]"><Outlet /></div>
      </main>
    </div>
  )
}
