import { useState } from 'react'
import type { DayPlan, DayPlanTask } from '@/types'
import { formatDuration, totalMinutes } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

interface DayReviewModalProps {
  open: boolean
  dayPlan: DayPlan
  dayPlanTasks: DayPlanTask[]
  onConfirm: (reflectionNote: string) => Promise<void>
  onCancel: () => void
}

export function DayReviewModal({
  open,
  dayPlan: _dayPlan,
  dayPlanTasks,
  onConfirm,
  onCancel,
}: DayReviewModalProps) {
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)

  if (!open) return null

  const completed = dayPlanTasks.filter(t => t.completed_at)
  const incomplete = dayPlanTasks.filter(t => !t.completed_at)
  const pct = dayPlanTasks.length > 0 ? Math.round((completed.length / dayPlanTasks.length) * 100) : 0
  const totalMins = totalMinutes(dayPlanTasks)
  const perfect = completed.length === dayPlanTasks.length && dayPlanTasks.length > 0

  const handleConfirm = async () => {
    setLoading(true)
    await onConfirm(note)
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md modal-enter overflow-hidden">
        <div className="bg-indigo-600 px-6 py-5 text-white">
          <h2 className="text-xl font-semibold">
            {perfect ? '🎉 Perfect day!' : 'Day Review'}
          </h2>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-indigo-200 text-sm">
              {completed.length}/{dayPlanTasks.length} tasks · {pct}% complete
            </span>
            {totalMins > 0 && (
              <span className="text-indigo-200 text-sm">· {formatDuration(totalMins)} planned</span>
            )}
          </div>
          {perfect && (
            <p className="text-indigo-100 text-sm mt-1">You completed everything you planned today.</p>
          )}
        </div>

        <div className="px-6 py-4 flex flex-col gap-4">
          {completed.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Completed</p>
              <div className="flex flex-col gap-1">
                {completed.map(t => (
                  <div key={t.id} className="flex items-center gap-2 text-sm text-gray-700">
                    <span className="text-green-500 shrink-0">✓</span>
                    <span className="truncate">{t.task?.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {incomplete.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Returning to backlog ({incomplete.length})
              </p>
              <div className="flex flex-col gap-1">
                {incomplete.map(t => (
                  <div key={t.id} className="flex items-center gap-2 text-sm text-gray-400">
                    <span className="shrink-0">○</span>
                    <span className="truncate">{t.task?.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">
              One thing for tomorrow? (optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="What's your most important task?"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <Button variant="secondary" onClick={onCancel} className="flex-1" disabled={loading}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} loading={loading} className="flex-1">
              Complete Day
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
