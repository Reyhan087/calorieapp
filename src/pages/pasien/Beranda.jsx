import { Link } from 'react-router-dom'
import { Plus, Flame, Bell, Check, ChevronRight, ShoppingBasket } from 'lucide-react'
import { useStore } from '../../store'
import { angka, hariIni, isoHari, jam, tglPanjang } from '../../lib/format'
import { statusGula } from '../../lib/perkeni'
import { URUTAN_WAKTU, waktuLabel } from '../../lib/plan'
import { terakhir, streak, seriHarian } from '../../lib/statistik'
import GaugeGula from '../../components/GaugeGula'
import BelumAdaDiet from '../../components/BelumAdaDiet'
import { IkonWaktu } from '../../components/MenuBaris'
import { Btn, Panel, Tone } from '../../components/ui'

function lalu(t) {
  const m = Math.round((Date.now() - new Date(t)) / 60000)
  if (m < 60) return `${m} menit lalu`
  if (m < 60 * 24) return `${Math.round(m / 60)} jam lalu`
  return `${Math.round(m / 1440)} hari lalu`
}

function Sparkline({ data }) {
  const v = data.map((d) => d.puasa).filter((x) => x != null)
  if (v.length < 2) return null
  const W = 220, H = 56, min = 60, max = 220
  const y = (n) => H - ((n - min) / (max - min)) * H
  const x = (i) => (i / (data.length - 1)) * W
  const pts = data.map((d, i) => (d.puasa == null ? null : `${x(i)},${y(d.puasa)}`)).filter(Boolean).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-14 w-full" role="img" aria-label="Tren gula darah puasa 7 hari">
      <rect x="0" y={y(130)} width={W} height={y(80) - y(130)} fill="#5FD3C0" opacity=".14" />
      <polyline points={pts} fill="none" stroke="#5FD3C0" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {data.map((d, i) => d.puasa != null && <circle key={i} cx={x(i)} cy={y(d.puasa)} r="3" fill="#0E2240" stroke="#5FD3C0" strokeWidth="2" />)}
    </svg>
  )
}

export default function Beranda() {
  const st = useStore()
  const g = terakhir(st.glukosa)
  const sg = g && statusGula(g.nilai, g.jenis)
  const hariKey = isoHari(new Date())
  const makanHariIni = st.makan[hariKey] ?? {}
  const h = st.rencana?.hari[hariIni()]
  const target = st.hasil.kalori.total
  const kaloriMasuk = h ? URUTAN_WAKTU.filter((w) => makanHariIni[w] && h.slot[w].menu).reduce((s, w) => s + h.slot[w].menu.kalori * st.rencana.porsi, 0) : 0
  const s = streak(st.makan)
  const now = new Date()
  const jamSekarang = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const aktif = st.pengingat.filter((p) => p.aktif).sort((a, b) => a.jam.localeCompare(b.jam))
  const berikut = aktif.find((p) => p.jam > jamSekarang) ?? aktif[0]
  const R = 34, C = 2 * Math.PI * R, pk = Math.min(1, kaloriMasuk / target)

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[15px] text-muted">{tglPanjang(new Date())}</p>
        <h1 className="text-[28px] font-extrabold leading-tight md:text-[32px]">Halo, {st.profil.nama.split(' ')[0]}</h1>
      </header>

      <section className="rise rounded-3xl bg-ink p-5 text-white md:p-6">
        {g ? (
          <div className="grid gap-6 [&>*]:min-w-0 md:grid-cols-[1.3fr_1fr] md:items-end">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-semibold text-white/60">Gula darah terakhir · {g.jenis === 'puasa' ? 'puasa' : g.jenis === '2jpp' ? '2 jam setelah makan' : 'sewaktu'}</span>
                <Tone nada={sg.nada}>{sg.label}</Tone>
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="num text-[64px] font-extrabold leading-none tracking-tight">{g.nilai}</span>
                <span className="text-[16px] text-white/70">mg/dL</span>
              </div>
              <div className="mb-4 mt-1 text-[14px] text-white/50">{lalu(g.t)}, pukul {jam(g.t)}</div>
              <GaugeGula nilai={g.nilai} jenis={g.jenis === 'puasa' ? 'puasa' : 'pp'} dark />
            </div>
            <div className="rounded-2xl bg-white/[.06] p-4">
              <div className="text-[14px] font-semibold text-white/70">Puasa, 7 hari terakhir</div>
              <Sparkline data={seriHarian(st.glukosa, 7)} />
              <Btn as={Link} to="/app/catat" variant="signal" className="mt-3 w-full"><Plus size={18} strokeWidth={3} /> Catat gula darah</Btn>
            </div>
          </div>
        ) : (
          <div>
            <h2 className="text-[20px] font-bold">Belum ada catatan gula darah</h2>
            <p className="mt-1 text-[15px] text-white/70">Catat gula darah puasamu besok pagi untuk mulai melihat tren.</p>
            <Btn as={Link} to="/app/catat" variant="signal" className="mt-4"><Plus size={18} strokeWidth={3} /> Catat sekarang</Btn>
          </div>
        )}
      </section>

      {!h ? <BelumAdaDiet /> : (
        <div className="grid gap-5 [&>*]:min-w-0 md:grid-cols-[1.4fr_1fr]">
          <Panel className="p-5">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-[19px] font-bold">Makan hari ini</h2>
              <Link to="/app/rencana" className="text-[14px] font-semibold text-brand hover:underline">Rencana minggu ini</Link>
            </div>
            <ul className="divide-y divide-line">
              {URUTAN_WAKTU.map((w) => {
                const m = h.slot[w].menu
                if (!m) return null
                const cek = !!makanHariIni[w]
                return (
                  <li key={w} className="flex items-center gap-3 py-3">
                    <IkonWaktu w={w} />
                    <Link to={`/app/menu/${m.id}`} className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold text-muted">{waktuLabel(w)}</span>
                      <span className={`block truncate font-display font-bold ${cek ? 'text-muted line-through' : ''}`}>{m.nama}</span>
                    </Link>
                    <button onClick={() => st.cekMakan(hariKey, w)} aria-pressed={cek} aria-label={`Tandai ${waktuLabel(w)} sudah dimakan`}
                      className={`grid h-9 w-9 place-items-center rounded-full border-2 transition-colors ${cek ? 'border-ok bg-ok text-white' : 'border-line text-transparent hover:border-ok'}`}>
                      <Check size={18} strokeWidth={3.5} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </Panel>

          <div className="space-y-5">
            <Panel className="flex items-center gap-4 p-5">
              <svg width="84" height="84" viewBox="0 0 84 84" className="-rotate-90 shrink-0" aria-hidden>
                <circle cx="42" cy="42" r={R} fill="none" stroke="#EEF3F9" strokeWidth="9" />
                <circle cx="42" cy="42" r={R} fill="none" stroke="#1F5FBF" strokeWidth="9" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pk)} style={{ transition: 'stroke-dashoffset .6s' }} />
              </svg>
              <div>
                <div className="text-[14px] text-muted">Kalori masuk</div>
                <div className="num text-[24px] font-extrabold leading-tight">{angka(kaloriMasuk)}</div>
                <div className="num text-[14px] text-muted">dari {angka(target)} kkal</div>
              </div>
            </Panel>
            <Panel className="grid grid-cols-2 divide-x divide-line">
              <div className="p-4">
                <Flame size={20} className="text-warn" />
                <div className="num mt-1 text-[24px] font-extrabold">{s} hari</div>
                <div className="text-[13px] text-muted">berturut-turut makan sesuai rencana</div>
              </div>
              <Link to="/app/profil" className="p-4 hover:bg-ice/50">
                <Bell size={20} className="text-brand" />
                <div className="num mt-1 text-[24px] font-extrabold">{berikut?.jam.replace(':', '.') ?? '—'}</div>
                <div className="text-[13px] text-muted">{berikut?.label ?? 'Belum ada pengingat'}</div>
              </Link>
            </Panel>
            <Link to="/app/belanja" className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 hover:border-brand">
              <ShoppingBasket size={20} className="text-brand" />
              <span className="flex-1 font-semibold">Daftar belanja minggu ini</span>
              <ChevronRight size={18} className="text-muted" />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
