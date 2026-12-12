import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { KRITERIA_AWAL } from './data/kriteria'
import { ALTERNATIF_AWAL } from './data/alternatif'
import { MENU_AWAL } from './data/menu'
import { PROFIL_DEMO, riwayatGlukosa, riwayatBerat, riwayatMakan, PENGINGAT_AWAL } from './data/dummy'
import { rekomendasi } from './lib/spk'
import { buatRencana } from './lib/plan'

const KUNCI = 'calorie.v2'
const Ctx = createContext(null)

const kosong = () => ({
  role: null,
  profil: null,
  kriteria: KRITERIA_AWAL,
  alternatif: ALTERNATIF_AWAL,
  menus: MENU_AWAL,
  diet: null,
  mulaiDiet: null,
  swaps: {},
  belanjaCek: {},
  glukosa: [],
  berat: [],
  makan: {},
  pengingat: PENGINGAT_AWAL,
  riwayat: [],
  log: [],
})

export const demoPasien = () => {
  const mulai = new Date(); mulai.setDate(mulai.getDate() - 19)
  return {
    ...kosong(),
    role: 'pasien',
    profil: PROFIL_DEMO,
    diet: 'A2',
    mulaiDiet: mulai.toISOString(),
    glukosa: riwayatGlukosa(),
    berat: riwayatBerat(),
    makan: riwayatMakan(),
    riwayat: [{ t: mulai.toISOString(), top: 'A2', dipilih: 'A2' }],
  }
}

function muat() {
  try {
    const raw = localStorage.getItem(KUNCI)
    if (raw) return { ...kosong(), ...JSON.parse(raw) }
  } catch { /* abaikan */ }
  return kosong()
}

export function StoreProvider({ children }) {
  const [s, setS] = useState(muat)
  useEffect(() => { try { localStorage.setItem(KUNCI, JSON.stringify(s)) } catch { /* penyimpanan tidak tersedia */ } }, [s])

  const set = useCallback((patch) => setS((p) => ({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) })), [])
  const catatLog = (jenis, deskripsi) => ({ id: Date.now() + Math.random(), jenis, deskripsi, t: new Date().toISOString() })

  const aksi = useMemo(() => ({
    set,
    masukDemo: () => setS(demoPasien()),
    masukAhli: () => set({ role: 'ahli' }),
    pasienBaru: () => setS((p) => ({ ...kosong(), kriteria: p.kriteria, alternatif: p.alternatif, menus: p.menus, role: 'pasien' })),
    keluar: () => set({ role: null }),
    resetDemo: () => { try { localStorage.removeItem(KUNCI) } catch { /* abaikan */ } setS(kosong()) },
    simpanProfil: (profil) => set({ profil }),
    pilihDiet: (kode, top) => set((p) => ({
      diet: kode, mulaiDiet: new Date().toISOString(), swaps: {}, belanjaCek: {},
      riwayat: [{ t: new Date().toISOString(), top, dipilih: kode }, ...p.riwayat],
    })),
    tukarMenu: (key, id) => set((p) => ({ swaps: { ...p.swaps, [key]: id } })),
    cekBelanja: (k) => set((p) => ({ belanjaCek: { ...p.belanjaCek, [k]: !p.belanjaCek[k] } })),
    tambahGlukosa: (g) => set((p) => ({ glukosa: [...p.glukosa, { id: 'g' + Date.now(), ...g }] })),
    tambahBerat: (b) => set((p) => ({ berat: [...p.berat, { id: 'b' + Date.now(), ...b }], profil: { ...p.profil, bb: b.nilai } })),
    cekMakan: (hari, w) => set((p) => ({ makan: { ...p.makan, [hari]: { ...(p.makan[hari] ?? {}), [w]: !p.makan[hari]?.[w] } } })),
    togglePengingat: (id) => set((p) => ({ pengingat: p.pengingat.map((x) => (x.id === id ? { ...x, aktif: !x.aktif } : x)) })),
    ubahJamPengingat: (id, jam) => set((p) => ({ pengingat: p.pengingat.map((x) => (x.id === id ? { ...x, jam } : x)) })),
    // ahli gizi
    simpanKriteria: (kriteria, ket) => set((p) => ({ kriteria, log: [catatLog('kriteria', ket), ...p.log] })),
    simpanAlternatif: (alternatif, ket) => set((p) => ({ alternatif, log: [catatLog('alternatif', ket), ...p.log] })),
    simpanMenu: (menus, ket) => set((p) => ({ menus, log: [catatLog('menu', ket), ...p.log] })),
  }), [set])

  const hasil = useMemo(() => (s.profil ? rekomendasi(s.profil, s.kriteria, s.alternatif, s.menus) : null), [s.profil, s.kriteria, s.alternatif, s.menus])
  const rencana = useMemo(() => {
    if (!s.diet || !s.profil) return null
    const alt = s.alternatif.find((a) => a.kode === s.diet)
    return alt ? buatRencana(alt, s.menus, s.profil, s.swaps, hasil?.kalori.total) : null
  }, [s.diet, s.profil, s.menus, s.swaps, s.alternatif, hasil])

  return <Ctx.Provider value={{ ...s, ...aksi, hasil, rencana }}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)
