import { useId } from 'react'

export default function Logo({ dark = false, size = 'md' }) {
  const s = size === 'lg' ? 'text-[26px]' : 'text-[19px]'
  const px = size === 'lg' ? 34 : 28
  const gid = 'calorie-leaf-' + useId().replace(/:/g, '')
  return (
    <span className={`inline-flex items-center gap-2 font-display font-extrabold tracking-tight ${s} ${dark ? 'text-white' : 'text-ink'}`}>
      <svg width={px} height={px} viewBox="430 172 680 680" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="583" y1="820" x2="1100" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={dark ? '#3D8BFF' : '#0647B8'} />
            <stop offset="1" stopColor={dark ? '#6FB0FF' : '#1877F2'} />
          </linearGradient>
        </defs>
        <path fill={dark ? '#FFFFFF' : '#0B1F3F'} d="M1062.5 364A332 332 0 1 0 540.2 764.8L650.5 654.5A176 176 0 1 1 927.4 442Z" />
        <path fill={`url(#${gid})`} d="M583 788L770 612C840 555 900 537 975 537L1100 537C1087 620 1042 700 987 745C902 815 792 835 702 822C652 815 612 803 583 788Z" />
      </svg>
      Calorie
    </span>
  )
}
