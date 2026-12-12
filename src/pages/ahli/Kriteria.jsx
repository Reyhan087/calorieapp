import { useMemo, useState } from 'react'
import { Plus, RotateCcw } from 'lucide-react'
import { useStore } from '../../store'
import { KRITERIA_AWAL } from '../../data/kriteria'
import { PASIEN_LAIN } from '../../data/dummy'
import { rekomendasi } from '../../lib/spk'
import { angka } from '../../lib/format'
import { Btn, Panel, Sheet, Toggle, Tone, Field, inputCls, Judul, Toast, BarKontribusi, warnaKriteria } from '../../components/ui'

const CONTOH = PASIEN_LAIN.slice(0, 4)

export default function Kriteria() {
  const st = useStore()
  const [draf, setDraf] = useState(st.kriteria)
  const [baru, setBaru] = useState(null)
  const [toast, setToast] = useState('')
  const aktif = draf.filter((k) => k.aktif !== false)
  const total = aktif.reduce((s, k) => s + k.bobot, 0)
  const pas = Math.abs(total - 1) < 0.0005
  const berubah = JSON.stringify(draf) !== JSON.stringify(st.kriteria)

  const ubah = (kode, patch) => setDraf(draf.map((k) => (k.kode === kode ? { ...k, ...patch } : k)))
  const pratinjau = useMemo(() => {
    const norm = draf.map((k) => ({ ...k, bobot: total ? k.bobot / total : 0 }))
    return CONTOH.map((p) => ({ p, lama: rekomendasi(p, st.kriteria, st.alternatif, st.menus).ranking[0], baru: rekomendasi(p, norm, st.alternatif, st.menus).ranking[0] }))
  }, [draf, total, st.kriteria, st.alternatif, st.menus])

  const simpan = () => {
    st.simpanKriteria(draf, 'Bobot kriteria diperbarui: ' + aktif.map((k) => `${k.kode} ${Math.round(k.bobot * 100)}%`).join(', '))
    setToast('Kriteria tersimpan'); setTimeout(() => setToast(''), 1800)
  }

  const tambah = () => {
    const kode = 'C' + (Math.max(...draf.map((k) => +k.kode.slice(1))) + 1)
    setDraf([...draf, { kode, nama: baru.nama.trim(), sifat: baru.sifat, bobot: +baru.bobot / 100, ket: baru.ket, aktif: true }])
    st.simpanAlternatif(st.alternatif.map((a) => ({ ...a, nilai: { ...a.nilai, [kode]: 5 } })), `Nilai awal ${kode} = 5 untuk semua alternatif`)
    setBaru(null)
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[30px] font-extrabold">Kriteria & bobot</h1>
          <p className="max-w-[70ch] text-[16px] text-muted">Ini bobot dasar. Sistem lalu menyesuaikannya per pasien (misalnya HbA1c tinggi menaikkan bobot indeks glikemik).</p>
        </div>
        <div className="flex gap-2">
          <Btn variant="line" onClick={() => setDraf(KRITERIA_AWAL)}><RotateCcw size={16} /> Bobot awal</Btn>
          <Btn variant="line" onClick={() => setBaru({ nama: '', sifat: 'benefit', bobot: 10, ket: '' })}><Plus size={16} /> Tambah kriteria</Btn>
        </div>
      </header>

      <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-[1fr_360px]">
        <Panel className="p-5">
          <BarKontribusi bagian={aktif.map((k) => ({ kode: k.kode, nama: k.nama, nilai: k.bobot }))} total={Math.max(1, total)} tinggi={14} />
          <ul className="mt-5 divide-y divide-line">
            {draf.map((k, i) => (
              <li key={k.kode} className={`grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2 py-4 ${k.aktif === false ? 'opacity-50' : ''}`}>
                <span className="num grid h-9 w-9 place-items-center rounded-lg text-[14px] font-extrabold text-white" style={{ background: warnaKriteria(k.kode, i) }}>{k.kode}</span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><span className="font-display text-[16px] font-bold">{k.nama}</span><Tone nada={k.sifat === 'cost' ? 'warn' : 'ok'}>{k.sifat === 'cost' ? 'Cost' : 'Benefit'}</Tone></div>
                  <p className="text-[14px] text-muted">{k.ket}</p>
                </div>
                <Toggle on={k.aktif !== false} onChange={() => ubah(k.kode, { aktif: k.aktif === false })} label={`Aktifkan ${k.nama}`} />
                <div className="col-span-3 flex items-center gap-3 sm:col-start-2 sm:col-span-2">
                  <input type="range" min="0" max="50" step="1" value={Math.round(k.bobot * 100)} disabled={k.aktif === false} onChange={(e) => ubah(k.kode, { bobot: +e.target.value / 100 })} className="flex-1" aria-label={`Bobot ${k.nama}`} />
                  <div className="flex w-[86px] items-center rounded-lg border border-line">
                    <input type="number" min="0" max="100" value={Math.round(k.bobot * 100)} disabled={k.aktif === false} onChange={(e) => ubah(k.kode, { bobot: Math.max(0, +e.target.value) / 100 })} className="num h-9 w-full bg-transparent px-2 text-right font-bold outline-none" aria-label={`Bobot ${k.nama} dalam persen`} />
                    <span className="pr-2 text-muted">%</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <span className="text-[15px]">Total bobot aktif <b className={`num ${pas ? 'text-ok' : 'text-bad'}`}>{angka(total * 100)}%</b> {!pas && <span className="text-[14px] text-bad">harus tepat 100%</span>}</span>
            <div className="flex gap-2">
              {berubah && <Btn variant="ghost" onClick={() => setDraf(st.kriteria)}>Batalkan</Btn>}
              <Btn disabled={!pas || !berubah} onClick={simpan}>Simpan bobot</Btn>
            </div>
          </div>
        </Panel>

        <Panel className="p-5 xl:sticky xl:top-6 xl:self-start">
          <Judul sub="Peringkat pertama untuk pasien contoh, dengan bobot di layar ini">Dampak ke pasien</Judul>
          <ul className="divide-y divide-line">
            {pratinjau.map(({ p, lama, baru: b }) => (
              <li key={p.id} className="py-3">
                <div className="font-semibold">{p.nama}</div>
                <div className="text-[13px] text-muted">HbA1c {angka(p.hba1c, 1)}% · budget {Math.round(p.budget / 1000)}rb{p.hipertensi ? ' · hipertensi' : ''}</div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[14px]">
                  {lama.kode === b.kode ? <Tone nada="mute">{b.nama} (skor {Math.round(b.skor * 100)})</Tone> : <><Tone nada="mute"><s>{lama.nama}</s></Tone><Tone nada="info">{b.nama} (skor {Math.round(b.skor * 100)})</Tone></>}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Sheet open={!!baru} onClose={() => setBaru(null)} title="Tambah kriteria">
        {baru && (
          <div className="space-y-4">
            <Field label="Nama kriteria"><input className={inputCls} value={baru.nama} onChange={(e) => setBaru({ ...baru, nama: e.target.value })} placeholder="Kandungan natrium" /></Field>
            <div>
              <span className="mb-1.5 block text-[14px] font-semibold">Sifat</span>
              <div className="grid grid-cols-2 gap-2">
                {[['cost', 'Cost', 'makin rendah makin baik'], ['benefit', 'Benefit', 'makin tinggi makin baik']].map(([v, l, k]) => (
                  <button key={v} onClick={() => setBaru({ ...baru, sifat: v })} aria-pressed={baru.sifat === v} className={`rounded-xl border p-3 text-left ${baru.sifat === v ? 'border-brand bg-brand-soft' : 'border-line'}`}><span className="block font-semibold">{l}</span><span className="text-[13px] text-muted">{k}</span></button>
                ))}
              </div>
            </div>
            <Field label="Bobot awal" unit="%" hint="Bobot lain perlu dikurangi supaya total tetap 100%"><input type="number" className={inputCls} value={baru.bobot} onChange={(e) => setBaru({ ...baru, bobot: e.target.value })} /></Field>
            <Field label="Keterangan"><input className={inputCls} value={baru.ket} onChange={(e) => setBaru({ ...baru, ket: e.target.value })} placeholder="Kenapa kriteria ini penting" /></Field>
            <p className="text-[13px] text-muted">Semua alternatif diberi nilai awal 5 untuk kriteria ini. Ubah di halaman Alternatif diet.</p>
            <Btn className="w-full" disabled={!baru.nama.trim() || !(baru.bobot > 0)} onClick={tambah}>Tambah kriteria</Btn>
          </div>
        )}
      </Sheet>
      <Toast pesan={toast} />
    </div>
  )
}
