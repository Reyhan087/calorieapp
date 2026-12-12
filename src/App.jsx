import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { StoreProvider } from './store'
import LayoutPasien from './components/LayoutPasien'
import LayoutAhli from './components/LayoutAhli'
import Welcome from './pages/Welcome'
import Mulai from './pages/pasien/Mulai'
import Rekomendasi from './pages/pasien/Rekomendasi'
import Perhitungan from './pages/ahli/Perhitungan'
import DetailDiet from './pages/pasien/DetailDiet'
import Rencana from './pages/pasien/Rencana'
import Belanja from './pages/pasien/Belanja'
import Resep from './pages/pasien/Resep'
import Beranda from './pages/pasien/Beranda'
import Catat from './pages/pasien/Catat'
import Progres from './pages/pasien/Progres'
import Profil from './pages/pasien/Profil'
import DashboardAhli from './pages/ahli/Dashboard'
import DetailPasien from './pages/ahli/DetailPasien'
import Kriteria from './pages/ahli/Kriteria'
import Alternatif from './pages/ahli/Alternatif'
import KelolaMenu from './pages/ahli/KelolaMenu'

function KeAtas() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <KeAtas />
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/mulai" element={<Mulai />} />
          <Route path="/app" element={<LayoutPasien />}>
            <Route index element={<Navigate to="beranda" replace />} />
            <Route path="beranda" element={<Beranda />} />
            <Route path="rekomendasi" element={<Rekomendasi />} />
            <Route path="rekomendasi/perhitungan" element={<Navigate to="/app/rekomendasi" replace />} />
            <Route path="diet/:kode" element={<DetailDiet />} />
            <Route path="rencana" element={<Rencana />} />
            <Route path="belanja" element={<Belanja />} />
            <Route path="menu/:id" element={<Resep />} />
            <Route path="catat" element={<Catat />} />
            <Route path="progres" element={<Progres />} />
            <Route path="profil" element={<Profil />} />
          </Route>
          <Route path="/ahli" element={<LayoutAhli />}>
            <Route index element={<DashboardAhli />} />
            <Route path="pasien/:id" element={<DetailPasien />} />
            <Route path="pasien/:id/perhitungan" element={<Perhitungan />} />
            <Route path="kriteria" element={<Kriteria />} />
            <Route path="alternatif" element={<Alternatif />} />
            <Route path="menu" element={<KelolaMenu />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </StoreProvider>
  )
}
