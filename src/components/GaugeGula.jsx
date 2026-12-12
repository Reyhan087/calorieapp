import { statusGula } from '../lib/perkeni'

// Pita rentang gula darah: zona rendah / target / di atas / tinggi dengan penanda nilai
export default function GaugeGula({ nilai, jenis = 'puasa', dark = false }) {
  const min = 40, max = jenis === 'puasa' ? 260 : 320
  const batas = jenis === 'puasa' ? 130 : 180
  const zona = [
    { dari: min, ke: 70, w: 'bg-bad' },
    { dari: 70, ke: batas, w: 'bg-ok' },
    { dari: batas, ke: batas + 50, w: 'bg-warn' },
    { dari: batas + 50, ke: max, w: 'bg-bad' },
  ]
  const pos = (v) => ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * 100
  const st = statusGula(nilai, jenis)
  return (
    <div>
      <div className="relative h-3">
        <div className="absolute inset-0 flex gap-[2px] overflow-hidden rounded-full">
          {zona.map((z) => <div key={z.dari} className={`${z.w} ${dark ? 'opacity-90' : ''}`} style={{ width: `${((z.ke - z.dari) / (max - min)) * 100}%` }} />)}
        </div>
        <div className="absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-ink shadow-md transition-[left] duration-500" style={{ left: `${pos(nilai)}%` }} aria-hidden />
      </div>
      <div className={`relative mt-2 h-4 text-[12px] ${dark ? 'text-white/60' : 'text-muted'}`}>
        <span className="absolute -translate-x-1/2" style={{ left: `${pos(70)}%` }}>70</span>
        <span className="absolute -translate-x-1/2" style={{ left: `${pos(batas)}%` }}>{batas}</span>
        <span className="absolute -translate-x-1/2" style={{ left: `${pos(batas + 50)}%` }}>{batas + 50}</span>
      </div>
      <span className="sr-only">Status: {st.label}</span>
    </div>
  )
}
