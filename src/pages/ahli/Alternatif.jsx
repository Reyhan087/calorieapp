import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useStore } from '../../store'
import { angka } from '../../lib/format'
import { Btn, Panel, Sheet, Toggle, Field, inputCls, Toast, Tone } from '../../components/ui'

const DIHITUNG = ['C4', 'C5', 'C6']

export default function Alternatif() {
  const st = useStore()
  const [draf, setDraf] = useState(st.alternatif)
  const [baru, setBaru] = useState(null)
  const [toast, setToast] = useState('')
  const K = st.kriteria.filter((k) => k.aktif !== false)
  const berubah = JSON.stringify(draf) !== JSON.stringify(st.alternatif)
  const nilai = (kode, kk, v) => setDraf(draf.map((a) => (a.kode === kode ? { ...a, nilai: { ...a.nilai, [kk]: Math.min(10, Math.max(1, v)) } } : a)))
  const ubah = (kode, patch) => setDraf(draf.map((a) => (a.kode === kode ? { ...a, ...patch } : a)))

  const tambah = () => {
    const kode = 'A' + (Math.max(...draf.map((a) => +a.kode.slice(1))) + 1)
    setDraf([...draf, { kode, nama: baru.nama.trim(), namaPanjang: 'Diet ' + baru.nama.trim(), ringkas: baru.ringkas, kalori: [+baru.min, +baru.max], nilai: Object.fromEntries(K.map((k) => [k.kode, 5])), manfaat: [], tips: [], aktif: true }])
    setBaru(null)
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[30px] font-extrabold">Alternatif diet</h1>
          <p className="max-w-[70ch] text-[16px] text-muted">Matriks keputusan dasar, skala 1–10 dan sudah berorientasi "makin tinggi makin baik". Kolom bertanda <Tone nada="info">auto</Tone> dihitung ulang per pasien dari menu, harga dan preferensi; nilai di sini hanya cadangan.</p>
        </div>
        <Btn variant="line" onClick={() => setBaru({ nama: '', ringkas: '', min: 1500, max: 2000 })}><Plus size={16} /> Tambah alternatif</Btn>
      </header>

      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-[15px]">
            <thead className="bg-ice text-left text-[13px] text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Alternatif</th>
                {K.map((k) => <th key={k.kode} className="px-2 py-3 text-center font-semibold" title={k.nama}>{k.kode}{DIHITUNG.includes(k.kode) && <span className="ml-1 rounded bg-brand-soft px-1 text-[11px] text-brand">auto</span>}<div className="font-normal">{k.nama}</div></th>)}
                <th className="px-3 py-3 font-semibold">Rentang kalori</th>
                <th className="px-3 py-3 font-semibold">Aktif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {draf.map((a) => (
                <tr key={a.kode} className={a.aktif === false ? 'opacity-50' : ''}>
                  <td className="px-4 py-3"><div className="font-semibold">{a.kode} · {a.nama}</div><div className="max-w-[260px] text-[13px] text-muted">{a.ringkas}</div></td>
                  {K.map((k) => (
                    <td key={k.kode} className="px-2 py-3 text-center">
                      <input type="number" min="1" max="10" step="0.5" value={a.nilai[k.kode] ?? 5} onChange={(e) => nilai(a.kode, k.kode, +e.target.value)}
                        className={`num h-9 w-14 rounded-lg border text-center font-bold outline-none focus:border-brand ${DIHITUNG.includes(k.kode) ? 'border-dashed border-line text-muted' : 'border-line'}`} aria-label={`${a.nama} ${k.nama}`} />
                    </td>
                  ))}
                  <td className="num px-3 py-3 text-[14px]">{a.kalori ? `${angka(a.kalori[0])}–${angka(a.kalori[1])}` : '—'}</td>
                  <td className="px-3 py-3"><Toggle on={a.aktif !== false} onChange={() => ubah(a.kode, { aktif: a.aktif === false })} label={`Aktifkan ${a.nama}`} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex justify-end gap-2 border-t border-line p-4">
          {berubah && <Btn variant="ghost" onClick={() => setDraf(st.alternatif)}>Batalkan</Btn>}
          <Btn disabled={!berubah} onClick={() => { st.simpanAlternatif(draf, 'Matriks alternatif diperbarui'); setToast('Alternatif tersimpan'); setTimeout(() => setToast(''), 1800) }}>Simpan matriks</Btn>
        </div>
      </Panel>

      <Sheet open={!!baru} onClose={() => setBaru(null)} title="Tambah alternatif diet">
        {baru && (
          <div className="space-y-4">
            <Field label="Nama diet"><input className={inputCls} value={baru.nama} onChange={(e) => setBaru({ ...baru, nama: e.target.value })} placeholder="Rendah Lemak" /></Field>
            <Field label="Deskripsi singkat"><input className={inputCls} value={baru.ringkas} onChange={(e) => setBaru({ ...baru, ringkas: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Kalori minimum" unit="kkal"><input type="number" className={inputCls} value={baru.min} onChange={(e) => setBaru({ ...baru, min: e.target.value })} /></Field>
              <Field label="Kalori maksimum" unit="kkal"><input type="number" className={inputCls} value={baru.max} onChange={(e) => setBaru({ ...baru, max: e.target.value })} /></Field>
            </div>
            <p className="text-[13px] text-muted">Nilai semua kriteria diisi 5. Tambahkan menu untuk diet ini di halaman Menu & harga supaya C4–C6 bisa dihitung.</p>
            <Btn className="w-full" disabled={!baru.nama.trim() || +baru.min >= +baru.max} onClick={tambah}>Tambah alternatif</Btn>
          </div>
        )}
      </Sheet>
      <Toast pesan={toast} />
    </div>
  )
}
