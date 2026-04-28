import { useEffect, useRef, useState, useCallback } from 'react'
import type { DayPlanTask } from '@/types'
import { addMinutes } from 'date-fns'

function computeStartDates(dayPlanTasks: DayPlanTask[], dayStartTime: string): Map<string, Date> {
  const result = new Map<string, Date>()
  const base = new Date()
  const [h, m] = dayStartTime.split(':').map(Number)
  base.setHours(h, m, 0, 0)

  let cursor = base
  for (const dpt of dayPlanTasks) {
    result.set(dpt.id, new Date(cursor))
    cursor = addMinutes(cursor, dpt.time_estimate_minutes)
  }
  return result
}

export function useTaskNotifications(
  dayPlanTasks: DayPlanTask[],
  dayStartTime: string
) {
  const [permission, setPermission] = useState<NotificationPermission>(
    () => typeof Notification !== 'undefined' ? Notification.permission : 'denied'
  )
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
  }

  const requestPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') return
    const result = await Notification.requestPermission()
    setPermission(result)
  }, [])

  useEffect(() => {
    clearTimers()

    if (permission !== 'granted' || dayPlanTasks.length === 0) return

    const startDates = computeStartDates(dayPlanTasks, dayStartTime)
    const now = Date.now()

    for (const dpt of dayPlanTasks) {
      if (dpt.completed_at) continue

      const startMs = startDates.get(dpt.id)?.getTime()
      if (!startMs) continue

      const title = dpt.task?.title ?? 'Task'
      const warningMs = startMs - 5 * 60 * 1000

      if (warningMs > now) {
        timersRef.current.push(
          setTimeout(() => {
            new Notification('Coming up in 5 min', { body: title, icon: '/favicon.svg' })
          }, warningMs - now)
        )
      }

      if (startMs > now) {
        timersRef.current.push(
          setTimeout(() => {
            new Notification('Starting now', { body: title, icon: '/favicon.svg' })
          }, startMs - now)
        )
      }
    }

    return clearTimers
  }, [dayPlanTasks, dayStartTime, permission])

  return { permission, requestPermission }
}
