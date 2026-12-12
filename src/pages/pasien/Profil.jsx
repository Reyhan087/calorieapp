import { Link, useNavigate } from 'react-router-dom'
import { Pencil, LogOut, RotateCcw } from 'lucide-react'
import { useStore } from '../../store'
import { AKTIVITAS } from '../../lib/perkeni'
import { rupiahK, angka, tglPendek } from '../../lib/format'
import { pantanganEfektif } from '../../lib/plan'
import KartuKesehatan from '../../components/KartuKesehatan'
import { Btn, Panel, Toggle, Tone, Judul } from '../../components/ui'

export default function Profil() {
  const st = useStore()
  const nav = useNavigate()
  const p = st.profil
  const nama = (k) => st.alternatif.find((a) => a.kode === k)?.namaPanjang ?? k
  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-extrabold">{p.nama}</h1>
          <p className="text-[15px] text-muted">{p.jk === 'L' ? 'Laki-laki' : 'Perempuan'}, {p.usia} tahun · {angka(p.bb, 1)} kg · {p.tb} cm · aktivitas {AKTIVITAS[p.aktivitas]?.label.toLowerCase()}</p>
        </div>
        <Btn as={Link} to="/mulai" variant="line"><Pencil size={16} /> Ubah data kesehatan</Btn>
      </header>

      <div className="grid gap-5 [&>*]:min-w-0 md:grid-cols-2">
        <div className="space-y-5">
          <KartuKesehatan p={p} />
          <Panel className="p-5">
            <Judul>Preferensi makan</Judul>
            <dl className="space-y-3 text-[15px]">
              <div className="flex justify-between"><dt className="text-muted">Budget per hari</dt><dd className="num font-bold">{rupiahK(p.budget)}</dd></div>
              <div><dt className="mb-1 text-muted">Suka</dt><dd className="flex flex-wrap gap-1.5">{p.preferensi.length ? p.preferensi.map((x) => <Tone key={x} nada="info">{x}</Tone>) : '—'}</dd></div>
              <div><dt className="mb-1 text-muted">Pantangan</dt><dd className="flex flex-wrap gap-1.5">{pantanganEfektif(p).length ? pantanganEfektif(p).map((x) => <Tone key={x} nada="mute">{x}</Tone>) : '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Hipertensi</dt><dd className="font-semibold">{p.hipertensi ? 'Ya' : 'Tidak'}</dd></div>
            </dl>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel className="p-5">
            <Judul sub="Pengingat muncul di beranda pada jamnya">Pengingat</Judul>
            <ul className="divide-y divide-line">
              {st.pengingat.map((x) => (
                <li key={x.id} className="flex items-center gap-3 py-2.5">
                  <input type="time" value={x.jam} onChange={(e) => st.ubahJamPengingat(x.id, e.target.value)} className="num h-9 w-[92px] rounded-lg border border-line px-2 text-[15px] font-semibold" aria-label={`Jam ${x.label}`} />
                  <span className={`flex-1 text-[15px] ${x.aktif ? '' : 'text-muted'}`}>{x.label}</span>
                  <Toggle on={x.aktif} onChange={() => st.togglePengingat(x.id)} label={x.label} />
                </li>
              ))}
            </ul>
          </Panel>
          <Panel className="p-5">
            <Judul>Riwayat rekomendasi</Judul>
            <ul className="divide-y divide-line">
              {st.riwayat.length ? st.riwayat.map((r, i) => (
                <li key={i} className="py-2.5 text-[15px]">
                  <div className="flex justify-between gap-3"><span className="font-semibold">{nama(r.dipilih)}</span><span className="text-muted">{tglPendek(r.t)}</span></div>
                  <div className="text-[13px] text-muted">{r.top === r.dipilih ? 'Sesuai peringkat pertama' : `Peringkat pertama saat itu: ${nama(r.top)}`}</div>
                </li>
              )) : <li className="py-2 text-[15px] text-muted">Belum pernah memilih diet.</li>}
            </ul>
          </Panel>
          <div className="flex flex-wrap gap-2">
            <Btn variant="line" onClick={() => { st.keluar(); nav('/') }}><LogOut size={16} /> Keluar</Btn>
            <Btn variant="danger" onClick={() => { st.resetDemo(); nav('/') }}><RotateCcw size={16} /> Hapus data & mulai ulang</Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
