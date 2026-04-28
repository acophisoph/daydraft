import { Navigate } from 'react-router-dom'
import { useAuthContext } from '@/contexts/AuthContext'
import { SignupForm } from '@/components/auth/SignupForm'
import { FullPageSpinner } from '@/components/ui/Spinner'

export function SignupPage() {
  const { user, loading } = useAuthContext()
  if (loading) return <FullPageSpinner />
  if (user) return <Navigate to="/plan" replace />

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">DayDraft</h1>
          <p className="text-sm text-gray-500 mt-1">Plan your day in 2 minutes</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-5">Create account</h2>
          <SignupForm />
        </div>
      </div>
    </div>
  )
}
