import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, Share2, Copy } from 'lucide-react'
import { useStore } from '../../store'
import { daftarBelanja, formatJumlah } from '../../lib/plan'
import { rupiah, rupiahK } from '../../lib/format'
import BelumAdaDiet from '../../components/BelumAdaDiet'
import { Btn, Panel, Toast } from '../../components/ui'

export default function Belanja() {
  const st = useStore()
  const [toast, setToast] = useState('')
  const data = useMemo(() => (st.rencana ? daftarBelanja(st.rencana) : null), [st.rencana])
  if (!data) return <BelumAdaDiet />
  const semua = data.grup.flatMap((g) => g.item)
  const kunci = (b) => `${b.n}|${b.u}`
  const sudah = semua.filter((b) => st.belanjaCek[kunci(b)])
  const sisa = semua.filter((b) => !st.belanjaCek[kunci(b)]).reduce((s, b) => s + b.h, 0)

  const teks = () => 'Daftar belanja Calorie (7 hari)\n\n' + data.grup.map((g) => `${g.kategori}\n` + g.item.map((b) => `- ${b.n}: ${formatJumlah(b.q, b.u)}`).join('\n')).join('\n\n') + `\n\nPerkiraan total: ${rupiah(data.total)}`
  const salin = async () => { try { await navigator.clipboard.writeText(teks()); setToast('Daftar belanja disalin') } catch { setToast('Tidak bisa menyalin di browser ini') } setTimeout(() => setToast(''), 2000) }

  return (
    <div className="space-y-5">
      <Link to="/app/rencana" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand"><ArrowLeft size={18} /> Rencana makan</Link>
      <header className="rounded-3xl bg-ink p-6 text-white">
        <h1 className="text-[28px] font-extrabold">Daftar belanja 7 hari</h1>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
          <div className="min-w-0"><div className="text-[12px] sm:text-[13px] text-white/60">Perkiraan total</div><div className="num whitespace-nowrap text-[16px] min-[380px]:text-[19px] sm:text-[24px] font-extrabold text-signal">{rupiahK(data.total)}</div></div>
          <div className="min-w-0"><div className="text-[12px] sm:text-[13px] text-white/60">Per hari</div><div className="num whitespace-nowrap text-[16px] min-[380px]:text-[19px] sm:text-[24px] font-extrabold">{rupiahK(data.total / 7)}</div></div>
          <div className="min-w-0"><div className="text-[12px] sm:text-[13px] text-white/60">Belum dibeli</div><div className="num whitespace-nowrap text-[16px] min-[380px]:text-[19px] sm:text-[24px] font-extrabold">{rupiahK(sisa)}</div></div>
        </div>
        <div className="mt-4 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-signal transition-[width]" style={{ width: `${(sudah.length / semua.length) * 100}%` }} /></div>
        <p className="mt-2 text-[14px] text-white/60">{sudah.length} dari {semua.length} bahan sudah dibeli</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Btn variant="signal" as="a" href={`https://wa.me/?text=${encodeURIComponent(teks())}`} target="_blank" rel="noreferrer"><Share2 size={18} /> Kirim lewat WhatsApp</Btn>
          <Btn variant="onDark" onClick={salin}><Copy size={18} /> Salin</Btn>
        </div>
      </header>

      {data.grup.map((g) => (
        <Panel key={g.kategori} className="px-5 py-4">
          <h2 className="mb-1 text-[17px] font-bold">{g.kategori}</h2>
          <ul className="divide-y divide-line">
            {g.item.map((b) => {
              const cek = !!st.belanjaCek[kunci(b)]
              return (
                <li key={kunci(b)}>
                  <button onClick={() => st.cekBelanja(kunci(b))} aria-pressed={cek} className="flex w-full items-center gap-3 py-3 text-left">
                    <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 ${cek ? 'border-ok bg-ok text-white' : 'border-line'}`}>{cek && <Check size={14} strokeWidth={3.5} />}</span>
                    <span className={`min-w-0 flex-1 ${cek ? 'text-muted line-through' : ''}`}>
                      <span className="block font-semibold">{b.n}</span>
                      <span className="block truncate text-[13px] text-muted">untuk {b.dipakai.slice(0, 2).join(', ')}{b.dipakai.length > 2 ? ` +${b.dipakai.length - 2}` : ''}</span>
                    </span>
                    <span className="text-right">
                      <span className="num block font-bold">{formatJumlah(b.q, b.u)}</span>
                      <span className="num block text-[13px] text-muted">{rupiahK(b.h)}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </Panel>
      ))}
      <p className="text-[13px] text-muted">Harga adalah perkiraan harga pasar per porsi dan bisa berbeda di daerahmu.</p>
      <Toast pesan={toast} />
    </div>
  )
}
