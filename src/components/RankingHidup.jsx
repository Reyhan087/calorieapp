// Daftar ranking yang bergerak saat data pasien diubah (dipakai di halaman depan & simulasi)
export default function RankingHidup({ ranking, dark = false, tinggi = 60, sebelum }) {
  const urut = ranking.map((a) => a.kode)
  const awal = sebelum ?? urut
  return (
    <div className="relative" style={{ height: ranking.length * (tinggi + 8) - 8 }} aria-live="polite">
      {[...ranking].sort((a, b) => a.kode.localeCompare(b.kode)).map((a) => {
        const i = urut.indexOf(a.kode)
        const naik = awal.indexOf(a.kode) - i
        return (
          <div key={a.kode} className={`rank-row absolute inset-x-0 flex items-center gap-3 rounded-xl px-3 ${dark ? (i === 0 ? 'bg-white text-ink' : 'bg-white/[.07] text-white') : i === 0 ? 'bg-ink text-white' : 'border border-line bg-white'}`}
            style={{ height: tinggi, transform: `translateY(${i * (tinggi + 8)}px)` }}>
            <span className={`num grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[15px] font-extrabold ${i === 0 ? (dark ? 'bg-ink text-signal' : 'bg-signal text-ink') : dark ? 'bg-white/10' : 'bg-ice text-ink'}`}>{i + 1}</span>
            <span className="min-w-0 flex-1 truncate font-display text-[15px] font-bold">{a.nama}</span>
            {naik !== 0 && (
              <span className={`text-[12px] font-bold ${naik > 0 ? (i === 0 && !dark ? 'text-signal' : 'text-ok') : 'text-bad'}`}>{naik > 0 ? `▲${naik}` : `▼${-naik}`}</span>
            )}
            <span className="num w-14 text-right text-[15px] font-bold">{Math.round(a.skor * 100)}</span>
          </div>
        )
      })}
    </div>
  )
}
