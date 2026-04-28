import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuthContext } from '@/contexts/AuthContext'
import { supabase, table } from '@/lib/supabase'
import type { UserSettings } from '@/types'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/contexts/ToastContext'

export function SettingsPage() {
  const { user } = useAuthContext()
  const { addToast } = useToast()
  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [startTime, setStartTime] = useState('09:00')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) return
    supabase.from(table('user_settings')).select('*').eq('user_id', user.id).maybeSingle()
      .then(({ data }: { data: UserSettings | null }) => {
        if (data) {
          setSettings(data)
          setStartTime(data.day_start_time.slice(0, 5))
        }
        setLoading(false)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    try {
      const { error } = await supabase
        .from(table('user_settings'))
        .upsert({ user_id: user.id, day_start_time: `${startTime}:00` })
      if (error) throw error
      addToast('Settings saved', 'success')
    } catch {
      addToast('Failed to save settings', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppShell>
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/plan" className="text-sm text-gray-500 hover:text-gray-700">← Back</Link>
          <h1 className="text-lg font-semibold text-gray-900">Settings</h1>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
          <div className="px-5 py-4">
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Day start time
            </label>
            <p className="text-xs text-gray-400 mb-3">Your first time block starts here</p>
            <input
              type="time"
              value={startTime}
              onChange={e => setStartTime(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="px-5 py-4">
            <p className="text-sm font-medium text-gray-700">Account</p>
            <p className="text-sm text-gray-400 mt-1">{user?.email}</p>
          </div>

          <div className="px-5 py-4">
            <p className="text-sm font-medium text-gray-700">Plan</p>
            <div className="flex items-center justify-between mt-2">
              <span className={`text-sm px-2.5 py-1 rounded-full text-xs font-medium ${
                settings?.is_pro
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {settings?.is_pro ? 'Pro' : 'Free'}
              </span>
              {!settings?.is_pro && (
                <Link to="/upgrade" className="text-sm text-indigo-600 hover:underline font-medium">
                  Upgrade to Pro →
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Button onClick={handleSave} loading={saving} disabled={loading}>
            Save settings
          </Button>
        </div>
      </div>
    </AppShell>
  )
}
