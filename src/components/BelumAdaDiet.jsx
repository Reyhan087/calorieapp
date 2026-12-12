import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { Btn } from './ui'

export default function BelumAdaDiet({ teks = 'Pilih pola diet dulu supaya rencana makan dan daftar belanja bisa disusun.' }) {
  return (
    <div className="rounded-3xl border border-dashed border-line bg-white p-8 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand"><Sparkles size={24} /></span>
      <h2 className="mt-4 text-[20px] font-bold">Belum ada diet aktif</h2>
      <p className="mx-auto mt-1 max-w-[42ch] text-[15px] text-muted">{teks}</p>
      <Btn as={Link} to="/app/rekomendasi" className="mt-5">Lihat rekomendasi</Btn>
    </div>
  )
}
