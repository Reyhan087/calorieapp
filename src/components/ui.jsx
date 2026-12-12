import { X } from 'lucide-react'
import { useEffect } from 'react'

export const WARNA_KRITERIA = { C1: '#257de0', C2: '#f47230', C3: '#00b894', C4: '#f2a600', C5: '#ee7fac', C6: '#008a17' }
const EKSTRA = ['#6a4fd0', '#5b6b82', '#b0413e']
export const warnaKriteria = (kode, i = 0) => WARNA_KRITERIA[kode] ?? EKSTRA[i % EKSTRA.length]

export function Btn({ as: As = 'button', variant = 'primary', size = 'md', className = '', ...p }) {
  const v = {
    primary: 'bg-brand text-white hover:bg-[#1a52a6] shadow-[0_1px_0_rgba(14,34,64,.25)]',
    ink: 'bg-ink text-white hover:bg-ink-2',
    signal: 'bg-signal text-ink hover:bg-[#7fe0d0]',
    ghost: 'bg-transparent text-brand hover:bg-brand-soft',
    line: 'bg-white text-ink border border-line hover:border-brand hover:text-brand',
    onDark: 'bg-white/10 text-white border border-white/20 hover:bg-white/20',
    danger: 'bg-white text-bad border border-bad-soft hover:bg-bad-soft',
  }[variant]
  const s = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-4 text-[15px]', lg: 'h-13 px-6 text-base' }[size]
  return <As className={`inline-flex items-center justify-center gap-2 rounded-[10px] font-display font-semibold transition-colors disabled:opacity-40 disabled:pointer-events-none ${v} ${s} ${className}`} {...p} />
}

export function Tone({ nada = 'ok', children, className = '' }) {
  const c = { ok: 'bg-ok-soft text-[#0a6e60]', warn: 'bg-warn-soft text-[#8a5e00]', bad: 'bg-bad-soft text-[#a12f2f]', info: 'bg-brand-soft text-brand', mute: 'bg-ice text-muted' }[nada]
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${c} ${className}`}>{children}</span>
}

export function Chip({ aktif, onClick, children }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={aktif}
      className={`h-9 rounded-full border px-3.5 text-[14px] font-medium transition-colors ${aktif ? 'border-brand bg-brand text-white' : 'border-line bg-white text-ink hover:border-brand'}`}>
      {children}
    </button>
  )
}

export function Segmented({ value, onChange, options, dark = false }) {
  return (
    <div role="tablist" className={`inline-flex rounded-[10px] p-1 ${dark ? 'bg-white/10' : 'bg-ice border border-line'}`}>
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
          className={`h-8 rounded-[7px] px-3 text-[14px] font-semibold transition-colors ${value === o.value ? (dark ? 'bg-white text-ink' : 'bg-white text-ink shadow-sm') : dark ? 'text-white/70' : 'text-muted hover:text-ink'}`}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-ok' : 'bg-line'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  )
}

export function Field({ label, hint, unit, error, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[14px] font-semibold text-ink">{label}</span>
      <div className={`flex items-center rounded-[10px] border bg-white focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15 ${error ? 'border-bad' : 'border-line'}`}>
        {children}
        {unit && <span className="pr-3 text-[14px] text-muted">{unit}</span>}
      </div>
      {error ? <span className="mt-1 block text-[13px] text-bad">{error}</span> : hint && <span className="mt-1 block text-[13px] text-muted">{hint}</span>}
    </label>
  )
}
export const inputCls = 'h-11 w-full min-w-0 flex-1 rounded-[10px] bg-transparent px-3 text-[16px] outline-none placeholder:text-[#9AA7B8]'

export function Panel({ className = '', children, ...p }) {
  return <section className={`rounded-2xl border border-line bg-white ${className}`} {...p}>{children}</section>
}

export function Judul({ children, aksi, sub }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="text-[19px] font-bold text-ink">{children}</h2>
        {sub && <p className="mt-0.5 text-[14px] text-muted">{sub}</p>}
      </div>
      {aksi}
    </div>
  )
}

export function Sheet({ open, onClose, title, children, wide = false }) {
  useEffect(() => {
    if (!open) return
    const f = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className={`rise max-h-[88vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[18px] font-bold">{title}</h3>
          <button onClick={onClose} aria-label="Tutup" className="grid h-9 w-9 place-items-center rounded-full hover:bg-ice"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Toast({ pesan }) {
  if (!pesan) return null
  return <div role="status" className="rise fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2.5 text-[14px] font-semibold text-white shadow-lg md:bottom-8">{pesan}</div>
}

// Bar bertumpuk kontribusi tiap kriteria (dipakai di ranking & bobot)
export function BarKontribusi({ bagian, total = 1, tinggi = 10, gap = true }) {
  return (
    <div className="flex w-full overflow-hidden rounded-full bg-ice" style={{ height: tinggi }}>
      {bagian.map((b, i) => (
        <div key={b.kode} title={`${b.nama ?? b.kode}: ${(b.nilai * 100).toFixed(1)}%`}
          style={{ width: `${(b.nilai / total) * 100}%`, background: warnaKriteria(b.kode, i), marginRight: gap && i < bagian.length - 1 ? 2 : 0 }} />
      ))}
    </div>
  )
}
