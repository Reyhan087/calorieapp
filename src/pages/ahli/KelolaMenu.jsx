import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react'
import { useStore } from '../../store'
import { WAKTU } from '../../data/menu'
import { PANTANGAN } from '../../data/kriteria'
import { rupiah } from '../../lib/format'
import { waktuLabel } from '../../lib/plan'
import { Btn, Panel, Sheet, Field, inputCls, Chip, Toast, Tone } from '../../components/ui'

const KAT = ['Sayur', 'Protein', 'Karbohidrat', 'Buah', 'Bumbu']
const kosong = () => ({ id: null, nama: '', waktu: 'siang', diet: [], kalori: 400, ig: 40, menit: 20, pantangan: [], bahan: [{ n: '', q: 100, u: 'g', k: 'Sayur', h: 2000 }], langkah: [''] })

export default function KelolaMenu() {
  const st = useStore()
  const [diet, setDiet] = useState('semua')
  const [cari, setCari] = useState('')
  const [form, setForm] = useState(null)
  const [toast, setToast] = useState('')
  const list = useMemo(() => st.menus.filter((m) => (diet === 'semua' || m.diet.includes(diet)) && m.nama.toLowerCase().includes(cari.toLowerCase())), [st.menus, diet, cari])
  const flash = (t) => { setToast(t); setTimeout(() => setToast(''), 1800) }

  const simpan = () => {
    const bahan = form.bahan.filter((b) => b.n.trim()).map((b) => ({ ...b, q: +b.q, h: +b.h }))
    const m = { ...form, kalori: +form.kalori, ig: +form.ig, menit: +form.menit, bahan, harga: bahan.reduce((s, b) => s + b.h, 0), langkah: form.langkah.filter((l) => l.trim()) }
    if (form.id) { st.simpanMenu(st.menus.map((x) => (x.id === form.id ? m : x)), `Menu "${m.nama}" diperbarui`); flash('Menu diperbarui') }
    else { st.simpanMenu([...st.menus, { ...m, id: 'm' + Date.now() }], `Menu baru "${m.nama}" ditambahkan`); flash('Menu ditambahkan') }
    setForm(null)
  }
  const hapus = (m) => { st.simpanMenu(st.menus.filter((x) => x.id !== m.id), `Menu "${m.nama}" dihapus`); flash('Menu dihapus') }
  const setB = (i, patch) => setForm({ ...form, bahan: form.bahan.map((b, j) => (j === i ? { ...b, ...patch } : b)) })
  const valid = form && form.nama.trim() && form.diet.length && form.bahan.some((b) => b.n.trim())

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[30px] font-extrabold">Menu & harga</h1>
          <p className="text-[16px] text-muted">{st.menus.length} menu lokal. Harga menu dijumlahkan otomatis dari harga bahan.</p>
        </div>
        <Btn onClick={() => setForm(kosong())}><Plus size={16} /> Tambah menu</Btn>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <select value={diet} onChange={(e) => setDiet(e.target.value)} className="h-10 rounded-[10px] border border-line bg-white px-3 text-[15px] font-semibold" aria-label="Filter pola diet">
          <option value="semua">Semua pola diet</option>
          {st.alternatif.map((a) => <option key={a.kode} value={a.kode}>{a.nama}</option>)}
        </select>
        <label className="flex h-10 flex-1 items-center gap-2 rounded-[10px] border border-line bg-white px-3 sm:max-w-xs">
          <Search size={16} className="text-muted" /><input value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari menu" className="w-full bg-transparent outline-none" />
        </label>
      </div>

      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-[15px]">
            <thead className="bg-ice text-left text-[13px] text-muted">
              <tr><th className="px-4 py-3 font-semibold">Menu</th><th className="px-3 py-3 font-semibold">Waktu</th><th className="px-3 py-3 font-semibold">Pola diet</th><th className="px-3 py-3 text-right font-semibold">Kalori</th><th className="px-3 py-3 text-right font-semibold">IG</th><th className="px-3 py-3 text-right font-semibold">Harga</th><th className="px-3 py-3 font-semibold">Mengandung</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((m) => (
                <tr key={m.id} className="hover:bg-ice/40">
                  <td className="px-4 py-3 font-semibold">{m.nama}</td>
                  <td className="px-3 py-3 text-[14px]">{waktuLabel(m.waktu)}</td>
                  <td className="px-3 py-3"><div className="flex flex-wrap gap-1">{m.diet.map((d) => <span key={d} className="rounded bg-ice px-1.5 text-[12px] font-semibold">{d}</span>)}</div></td>
                  <td className="num px-3 py-3 text-right">{m.kalori}</td>
                  <td className="num px-3 py-3 text-right">{m.ig}</td>
                  <td className="num px-3 py-3 text-right">{rupiah(m.harga)}</td>
                  <td className="px-3 py-3"><div className="flex flex-wrap gap-1">{m.pantangan.map((p) => <Tone key={p} nada="mute">{p.replace('Alergi ', '').replace('Tidak Suka ', '').replace('Tanpa ', '')}</Tone>)}</div></td>
                  <td className="whitespace-nowrap pr-3 text-right">
                    <button onClick={() => setForm({ ...m, langkah: m.langkah.length ? m.langkah : [''] })} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-ice" aria-label={`Ubah ${m.nama}`} style={{ display: 'inline-grid' }}><Pencil size={16} /></button>
                    <button onClick={() => hapus(m)} className="grid h-8 w-8 place-items-center rounded-lg text-bad hover:bg-bad-soft" aria-label={`Hapus ${m.nama}`} style={{ display: 'inline-grid' }}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={8} className="px-4 py-10 text-center text-muted">Tidak ada menu yang cocok. Ubah filter atau tambah menu baru.</td></tr>}
            </tbody>
          </table>
        </div>
      </Panel>

      <Sheet open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Ubah menu' : 'Tambah menu'} wide>
        {form && (
          <div className="space-y-4">
            <Field label="Nama menu"><input className={inputCls} value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Pepes ikan nila" /></Field>
            <div>
              <span className="mb-1.5 block text-[14px] font-semibold">Waktu makan</span>
              <div className="flex flex-wrap gap-2">{WAKTU.map((w) => <Chip key={w.id} aktif={form.waktu === w.id} onClick={() => setForm({ ...form, waktu: w.id })}>{w.label}</Chip>)}</div>
            </div>
            <div>
              <span className="mb-1.5 block text-[14px] font-semibold">Cocok untuk pola diet</span>
              <div className="flex flex-wrap gap-2">{st.alternatif.map((a) => <Chip key={a.kode} aktif={form.diet.includes(a.kode)} onClick={() => setForm({ ...form, diet: form.diet.includes(a.kode) ? form.diet.filter((x) => x !== a.kode) : [...form.diet, a.kode] })}>{a.nama}</Chip>)}</div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Kalori" unit="kkal"><input type="number" className={inputCls} value={form.kalori} onChange={(e) => setForm({ ...form, kalori: e.target.value })} /></Field>
              <Field label="Indeks glikemik"><input type="number" className={inputCls} value={form.ig} onChange={(e) => setForm({ ...form, ig: e.target.value })} /></Field>
              <Field label="Waktu masak" unit="menit"><input type="number" className={inputCls} value={form.menit} onChange={(e) => setForm({ ...form, menit: e.target.value })} /></Field>
            </div>
            <div>
              <span className="mb-1.5 block text-[14px] font-semibold">Mengandung (disembunyikan dari pasien dengan pantangan ini)</span>
              <div className="flex flex-wrap gap-2">{PANTANGAN.map((p) => <Chip key={p} aktif={form.pantangan.includes(p)} onClick={() => setForm({ ...form, pantangan: form.pantangan.includes(p) ? form.pantangan.filter((x) => x !== p) : [...form.pantangan, p] })}>{p}</Chip>)}</div>
            </div>
            <div>
              <span className="mb-1.5 block text-[14px] font-semibold">Bahan & harga per porsi</span>
              <div className="space-y-2">
                {form.bahan.map((b, i) => (
                  <div key={i} className="grid grid-cols-[1fr_70px_64px_110px_100px_32px] items-center gap-2">
                    <input className="h-10 rounded-lg border border-line px-2" placeholder="Nama bahan" value={b.n} onChange={(e) => setB(i, { n: e.target.value })} aria-label="Nama bahan" />
                    <input type="number" className="num h-10 rounded-lg border border-line px-2 text-right" value={b.q} onChange={(e) => setB(i, { q: e.target.value })} aria-label="Jumlah" />
                    <input className="h-10 rounded-lg border border-line px-2" value={b.u} onChange={(e) => setB(i, { u: e.target.value })} aria-label="Satuan" />
                    <select className="h-10 rounded-lg border border-line px-1 text-[14px]" value={b.k} onChange={(e) => setB(i, { k: e.target.value })} aria-label="Kategori">{KAT.map((k) => <option key={k}>{k}</option>)}</select>
                    <input type="number" className="num h-10 rounded-lg border border-line px-2 text-right" value={b.h} onChange={(e) => setB(i, { h: e.target.value })} aria-label="Harga rupiah" />
                    <button onClick={() => setForm({ ...form, bahan: form.bahan.filter((_, j) => j !== i) })} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-ice" aria-label="Hapus bahan"><X size={16} /></button>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex items-center justify-between">
                <button onClick={() => setForm({ ...form, bahan: [...form.bahan, { n: '', q: 100, u: 'g', k: 'Sayur', h: 2000 }] })} className="text-[14px] font-semibold text-brand">+ Tambah bahan</button>
                <span className="text-[14px]">Harga menu <b className="num">{rupiah(form.bahan.reduce((s, b) => s + (+b.h || 0), 0))}</b></span>
              </div>
            </div>
            <div>
              <span className="mb-1.5 block text-[14px] font-semibold">Cara membuat</span>
              <div className="space-y-2">
                {form.langkah.map((l, i) => (
                  <input key={i} className="h-10 w-full rounded-lg border border-line px-3" placeholder={`Langkah ${i + 1}`} value={l} onChange={(e) => setForm({ ...form, langkah: form.langkah.map((x, j) => (j === i ? e.target.value : x)) })} />
                ))}
              </div>
              <button onClick={() => setForm({ ...form, langkah: [...form.langkah, ''] })} className="mt-2 text-[14px] font-semibold text-brand">+ Tambah langkah</button>
            </div>
            <Btn className="w-full" disabled={!valid} onClick={simpan}>{form.id ? 'Simpan perubahan' : 'Tambah menu'}</Btn>
          </div>
        )}
      </Sheet>
      <Toast pesan={toast} />
    </div>
  )
}
