import { Link } from 'react-router-dom'
import { Sunrise, Sun, Apple, Moon, ChevronRight } from 'lucide-react'
import { rupiahK } from '../lib/format'
import { waktuLabel } from '../lib/plan'

export const IKON_WAKTU = { sarapan: Sunrise, siang: Sun, camilan: Apple, malam: Moon }

export function IkonWaktu({ w, className = '' }) {
  const I = IKON_WAKTU[w] ?? Sun
  return <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand ${className}`}><I size={20} /></span>
}

export default function MenuBaris({ menu, waktu, porsi = 1, kanan, pengganti }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <IkonWaktu w={waktu} />
      <Link to={`/app/menu/${menu.id}`} className="min-w-0 flex-1 hover:text-brand">
        <span className="block text-[13px] font-semibold text-muted">{waktuLabel(waktu)}{pengganti && ' · menu pengganti'}</span>
        <span className="block truncate font-display text-[16px] font-bold">{menu.nama}</span>
        <span className="num block text-[13px] text-muted">{Math.round(menu.kalori * porsi)} kkal · IG {menu.ig} · {rupiahK(menu.harga * porsi)}</span>
      </Link>
      {kanan ?? <ChevronRight size={18} className="text-muted" />}
    </div>
  )
}
