import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/auth.store'
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import AppLayout from './components/layout/AppLayout'
import OverviewPage from './pages/representative/OverviewPage'
import AssociationsPage from './pages/representative/AssociationsPage'
import TeamsPage from './pages/representative/TeamsPage'
import ResourcesPage from './pages/representative/ResourcesPage'
import NeedsPage from './pages/representative/NeedsPage'
import ServicesPage from './pages/representative/ServicesPage'
import TentDashboardPage from './pages/worker/TentDashboardPage'
import WorkerTeamPage from './pages/worker/WorkerTeamPage'
import MyTeamPage from './pages/volunteer/MyTeamPage'
import MyServicesPage from './pages/volunteer/MyServicesPage'

function RoleRedirect() {
  const role = useAuthStore((s) => s.user?.role)
  if (role === 'representative') return <Navigate to="/overview" replace />
  if (role === 'worker') return <Navigate to="/tent" replace />
  if (role === 'volunteer') return <Navigate to="/my-team" replace />
  return <Navigate to="/login" replace />
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn())
  if (!isLoggedIn) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Protected routes */}
        <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<RoleRedirect />} />

          {/* Representative */}
          <Route path="overview" element={<OverviewPage />} />
          <Route path="associations" element={<AssociationsPage />} />
          <Route path="teams" element={<TeamsPage />} />
          <Route path="resources" element={<ResourcesPage />} />
          <Route path="needs" element={<NeedsPage />} />
          <Route path="services" element={<ServicesPage />} />

          {/* Worker */}
          <Route path="tent" element={<TentDashboardPage />} />
          <Route path="worker-team" element={<WorkerTeamPage />} />

          {/* Volunteer */}
          <Route path="my-team" element={<MyTeamPage />} />
          <Route path="my-services" element={<MyServicesPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
