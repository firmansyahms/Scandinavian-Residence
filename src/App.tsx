import { useEffect, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { DemoBanner, DisclaimerPopup, FeedbackButton } from './components/common'
import { useStore } from './store/store'
import { nextOnboardingPath } from './store/derive'
import Landing from './pages/Landing'
import KosList from './pages/kos/KosList'
import KosDetail from './pages/kos/KosDetail'
import KosAll from './pages/kos/KosAll'
import Help from './pages/Help'
import NotFound from './pages/NotFound'
import Login from './pages/onboarding/Login'
import Register from './pages/onboarding/Register'
import Otp from './pages/onboarding/Otp'
import ConsentPage from './pages/onboarding/Consent'
import Kyc from './pages/onboarding/Kyc'
import CreatePin from './pages/onboarding/CreatePin'
import Preferences from './pages/onboarding/Preferences'
import AppShell from './components/AppShell'
import Dashboard from './pages/app/Dashboard'
import Rentals from './pages/app/Rentals'
import NewRental from './pages/app/NewRental'
import RentalDetail from './pages/app/RentalDetail'
import InitialPayment from './pages/app/InitialPayment'
import CheckIn from './pages/app/CheckIn'
import CheckOut from './pages/app/CheckOut'
import ClaimPage from './pages/app/Claim'
import Payments from './pages/app/Payments'
import BillPayment from './pages/app/BillPayment'
import Receipt from './pages/app/Receipt'
import History from './pages/app/History'
import Complaints from './pages/app/Complaints'
import ComplaintDetail from './pages/app/ComplaintDetail'
import Profile from './pages/app/Profile'
import Disputes from './pages/app/Disputes'
import DisputeDetail from './pages/app/DisputeDetail'
import Scenario from './pages/app/Scenario'
import CsChatPage from './pages/app/CsChat'
import { DataRequestsPage, UsersPage } from './pages/app/Company'
import PromosPage from './pages/app/Promos'
import MyVouchers from './pages/app/MyVouchers'
import RiskPage from './pages/app/Risk'
import BusinessSim from './pages/app/BusinessSim'

function RequireAuth({ children }: { children: ReactNode }) {
  const { me, state } = useStore()
  const loc = useLocation()
  if (!me) return <Navigate to="/masuk" replace state={{ from: loc.pathname }} />
  if (state.session.pendingOtp) return <Navigate to="/masuk/otp" replace />
  const next = nextOnboardingPath(me)
  if (next) return <Navigate to={next} replace />
  return <>{children}</>
}

function RequireSession({ children }: { children: ReactNode }) {
  const { me } = useStore()
  if (!me) return <Navigate to="/masuk" replace />
  return <>{children}</>
}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <a href="#konten" className="sr-only z-[80] rounded-lg bg-fjord px-4 py-2 text-onaccent focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Lewati ke konten
      </a>
      <DemoBanner />
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/kos" element={<KosList />} />
        <Route path="/kos/semua" element={<KosAll />} />
        <Route path="/kos/:id" element={<KosDetail />} />
        <Route path="/bantuan" element={<Help />} />
        <Route path="/bantuan/:topic" element={<Help />} />
        <Route path="/bantuan/:topic/:article" element={<Help />} />
        <Route path="/kebijakan-privasi" element={<Navigate to="/bantuan/kebijakan-privasi/umum" replace />} />
        <Route path="/syarat-ketentuan" element={<Navigate to="/bantuan/syarat-ketentuan/umum" replace />} />
        <Route path="/masuk" element={<Login />} />
        <Route path="/daftar" element={<Register />} />
        <Route path="/masuk/otp" element={<RequireSession><Otp /></RequireSession>} />
        <Route path="/masuk/persetujuan" element={<RequireSession><ConsentPage /></RequireSession>} />
        <Route path="/masuk/verifikasi" element={<RequireSession><Kyc /></RequireSession>} />
        <Route path="/masuk/pin" element={<RequireSession><CreatePin /></RequireSession>} />
        <Route path="/masuk/preferensi" element={<RequireSession><Preferences /></RequireSession>} />
        <Route path="/app" element={<RequireAuth><AppShell /></RequireAuth>}>
          <Route index element={<Dashboard />} />
          <Route path="sewa" element={<Rentals />} />
          <Route path="sewa/baru" element={<NewRental />} />
          <Route path="sewa/:id" element={<RentalDetail />} />
          <Route path="sewa/:id/ubah" element={<NewRental />} />
          <Route path="sewa/:id/bayar" element={<InitialPayment />} />
          <Route path="sewa/:id/checkin" element={<CheckIn />} />
          <Route path="sewa/:id/checkout" element={<CheckOut />} />
          <Route path="sewa/:id/klaim" element={<ClaimPage />} />
          <Route path="pembayaran" element={<Payments />} />
          <Route path="pembayaran/:id/:billId" element={<BillPayment />} />
          <Route path="kuitansi/:txId" element={<Receipt />} />
          <Route path="riwayat" element={<History />} />
          <Route path="pengaduan" element={<Complaints />} />
          <Route path="pengaduan/:id" element={<ComplaintDetail />} />
          <Route path="chat-cs" element={<CsChatPage />} />
          <Route path="profil" element={<Profile />} />
          <Route path="sengketa" element={<Disputes />} />
          <Route path="sengketa/:id" element={<DisputeDetail />} />
          <Route path="skenario" element={<Scenario />} />
          <Route path="permintaan-data" element={<DataRequestsPage />} />
          <Route path="pengguna" element={<UsersPage />} />
          <Route path="promo" element={<PromosPage />} />
          <Route path="voucher" element={<MyVouchers />} />
          <Route path="risiko" element={<RiskPage />} />
          <Route path="simulasi" element={<BusinessSim />} />
          <Route path="*" element={<NotFound inApp />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      <DisclaimerPopup />
      <FeedbackButton />
    </>
  )
}
