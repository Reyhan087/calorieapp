import { kebutuhanKalori, kategoriImt, statusHba1c, statusGula } from '../lib/perkeni'
import { angka } from '../lib/format'
import { Tone } from './ui'

// Ringkasan klinis yang dihitung langsung dari input pasien
export default function KartuKesehatan({ p, ringkas = false }) {
  const valid = p.bb > 20 && p.tb > 100 && p.usia >= 18
  const k = valid ? kebutuhanKalori(p) : null
  const ki = k && kategoriImt(k.imt)
  const sh = statusHba1c(p.hba1c)
  const sg = p.gdp ? statusGula(+p.gdp, 'puasa') : null
  return (
    <div className="rounded-2xl bg-ink p-5 text-white">
      <div className="text-[14px] font-semibold text-white/60">Kebutuhan kalori harian</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="num text-[44px] font-extrabold leading-none text-signal">{k ? angka(k.total) : '—'}</span>
        <span className="text-[15px] text-white/70">kkal</span>
      </div>
      <div className="mt-1 text-[13px] text-white/50">Rumus PERKENI 2021</div>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-white/10 pt-4 text-[14px]">
        <div><dt className="text-white/60">IMT</dt><dd className="mt-0.5 flex flex-wrap items-center gap-2"><span className="num text-[20px] font-bold">{k ? angka(k.imt, 1) : '—'}</span>{ki && <Tone nada={ki.nada}>{ki.label}</Tone>}</dd></div>
        <div><dt className="text-white/60">Berat ideal</dt><dd className="num mt-0.5 text-[20px] font-bold">{k ? `${angka(k.bbi, 1)} kg` : '—'}</dd></div>
        <div><dt className="text-white/60">HbA1c</dt><dd className="mt-0.5 flex flex-wrap items-center gap-2"><span className="num text-[20px] font-bold">{p.hba1c ? `${angka(p.hba1c, 1)}%` : '—'}</span>{sh && <Tone nada={sh.nada}>{sh.label}</Tone>}</dd></div>
        <div><dt className="text-white/60">Gula darah puasa</dt><dd className="mt-0.5 flex flex-wrap items-center gap-2"><span className="num text-[20px] font-bold">{p.gdp || '—'}</span>{sg && <Tone nada={sg.nada}>{sg.label}</Tone>}</dd></div>
      </dl>

      {k && !ringkas && (
        <details className="mt-4 border-t border-white/10 pt-3 text-[14px]">
          <summary className="cursor-pointer font-semibold text-white/80">Lihat langkah hitungnya</summary>
          <ul className="mt-2 space-y-1.5">
            {k.langkah.map((l) => (
              <li key={l.label} className="flex justify-between gap-3 text-white/70"><span>{l.label}</span><span className="num shrink-0">{l.nilai >= 0 ? '+' : ''}{angka(l.nilai)}</span></li>
            ))}
            <li className="flex justify-between border-t border-white/10 pt-1.5 font-bold"><span>Total (dibulatkan)</span><span className="num">{angka(k.total)} kkal</span></li>
          </ul>
        </details>
      )}
    </div>
  )
}
