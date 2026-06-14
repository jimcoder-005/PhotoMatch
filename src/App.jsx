import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import SiteLayout from './components/SiteLayout'
import AdminPage from './pages/AdminPage'
import BookingPage from './pages/BookingPage'
import BookingConfirmationPage from './pages/BookingConfirmationPage'
import CompareShortlistPage from './pages/CompareShortlistPage'
import ClientDashboardPage from './pages/ClientDashboardPage'
import ForPhotographersPage from './pages/ForPhotographersPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import MessagesPage from './pages/MessagesPage'
import PhotoshootPrepPage from './pages/PhotoshootPrepPage'
import PhotographerCalendarPage from './pages/PhotographerCalendarPage'
import PhotographerDashboardPage from './pages/PhotographerDashboardPage'
import PhotographerPackagesPricingPage from './pages/PhotographerPackagesPricingPage'
import PhotographerProfilePage from './pages/PhotographerProfilePage'
import PhotographerProfileSettingsPage from './pages/PhotographerProfileSettingsPage'
import PhotographersPage from './pages/PhotographersPage'
import PhotographyJobsPage from './pages/PhotographyJobsPage'
import PortfolioPage from './pages/PortfolioPage'
import ProfilePage from './pages/ProfilePage'
import SignupPage from './pages/SignupPage'
import ThankYouPage from './pages/ThankYouPage'

function RootEntryPage() {
  const { currentUser } = useAuth()

  if (currentUser?.role === 'client') {
    return <Navigate to="/book" replace />
  }

  if (currentUser?.role === 'photographer') {
    return <Navigate to="/portfolio" replace />
  }

  return <HomePage />
}

function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<RootEntryPage />} />
        <Route path="/event" element={<PortfolioPage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/photographers" element={<PhotographersPage />} />
        <Route path="/photographers/:creatorId" element={<PhotographerProfilePage />} />
        <Route path="/photography-jobs" element={<PhotographyJobsPage />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/thank-you" element={<ThankYouPage />} />
        <Route path="/booking-confirmation/:bookingId" element={<BookingConfirmationPage />} />
        <Route path="/for-photographers" element={<ForPhotographersPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/login/client" element={<LoginPage />} />
        <Route path="/login/photographer" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/signup/client" element={<SignupPage />} />
        <Route path="/signup/photographer" element={<SignupPage />} />
        <Route path="/dashboard" element={<ClientDashboardPage />} />
        <Route path="/compare-shortlist" element={<CompareShortlistPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/photoshoot-prep/:conversationId" element={<PhotoshootPrepPage />} />
        <Route path="/photographer-dashboard" element={<PhotographerDashboardPage />} />
        <Route path="/photographer-calendar" element={<PhotographerCalendarPage />} />
        <Route path="/photographer/packages-pricing" element={<PhotographerPackagesPricingPage />} />
        <Route path="/photographer/profile-settings" element={<PhotographerProfileSettingsPage />} />
        <Route path="/my-portfolio" element={<PortfolioPage />} />
        <Route
          path="/photographer-enquiries"
          element={<MessagesPage />}
        />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  )
}

export default App
