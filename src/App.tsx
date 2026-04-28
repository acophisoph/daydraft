import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { ToastProvider } from '@/contexts/ToastContext'
import { ToastContainer } from '@/components/ui/Toast'
import { AuthGuard } from '@/components/auth/AuthGuard'
import { LoginPage } from '@/pages/LoginPage'
import { SignupPage } from '@/pages/SignupPage'
import { PlannerPage } from '@/pages/PlannerPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { UpgradePage } from '@/pages/UpgradePage'

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/plan" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/plan" element={<AuthGuard><PlannerPage /></AuthGuard>} />
            <Route path="/settings" element={<AuthGuard><SettingsPage /></AuthGuard>} />
            <Route path="/upgrade" element={<AuthGuard><UpgradePage /></AuthGuard>} />
            <Route path="*" element={<Navigate to="/plan" replace />} />
          </Routes>
          <ToastContainer />
        </AuthProvider>
      </BrowserRouter>
    </ToastProvider>
  )
}
