import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useAuthContext } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/contexts/ToastContext'
import { Spinner } from '@/components/ui/Spinner'

export function UpgradePage() {
  const { user } = useAuthContext()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (sessionId) {
      setSuccess(true)
      const timer = setTimeout(() => navigate('/plan'), 3000)
      return () => clearTimeout(timer)
    }
  }, [sessionId, navigate])

  const handleUpgrade = async () => {
    if (!user) return
    setLoading(true)
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: {
          customer_email: user.email,
          client_reference_id: user.id,
          success_url: `${import.meta.env.VITE_APP_URL}/upgrade?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${import.meta.env.VITE_APP_URL}/upgrade`,
        },
      })
      if (error) throw error
      if (data?.url) window.location.href = data.url
    } catch {
      addToast('Failed to start checkout — please try again', 'error')
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-4xl mb-4">⭐</div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome to Pro!</h1>
          <p className="text-gray-500 mt-2 text-sm">Your account has been upgraded.</p>
          <p className="text-gray-400 text-xs mt-1">Redirecting to your planner…</p>
          <Spinner className="mx-auto mt-4" />
        </div>
      </div>
    )
  }

  return (
    <AppShell>
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/settings" className="text-sm text-gray-500 hover:text-gray-700">← Back</Link>
          <h1 className="text-lg font-semibold text-gray-900">Upgrade to Pro</h1>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6 text-center">
          <div className="text-3xl mb-3">⭐</div>
          <h2 className="text-xl font-bold text-gray-900">DayDraft Pro</h2>
          <p className="text-3xl font-bold text-gray-900 mt-2">$6<span className="text-base font-normal text-gray-400">/month</span></p>
          <p className="text-sm text-gray-500 mt-0.5">or $48/year — 2 months free</p>

          <ul className="text-sm text-gray-600 mt-6 space-y-2 text-left">
            {[
              'Unlimited planning history',
              'Keyboard shortcuts',
              'Week-over-week completion stats',
              'CSV export of completed tasks',
            ].map(feature => (
              <li key={feature} className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                {feature}
              </li>
            ))}
          </ul>

          <Button
            onClick={handleUpgrade}
            loading={loading}
            className="w-full mt-6"
            size="lg"
          >
            Upgrade to Pro
          </Button>
          <p className="text-xs text-gray-400 mt-3">Powered by Stripe · Cancel anytime</p>
        </div>
      </div>
    </AppShell>
  )
}
