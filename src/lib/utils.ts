import type { DayPlanTask } from '@/types'
import { format, addMinutes } from 'date-fns'

export function calculateStartTimes(
  dayPlanTasks: DayPlanTask[],
  dayStartTime: string
): Record<string, string> {
  const result: Record<string, string> = {}
  const baseDate = new Date()
  const [hours, minutes] = dayStartTime.split(':').map(Number)
  baseDate.setHours(hours, minutes, 0, 0)

  let current = baseDate
  for (const dpt of dayPlanTasks) {
    result[dpt.id] = format(current, 'h:mm a')
    current = addMinutes(current, dpt.time_estimate_minutes)
  }
  return result
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

export function totalMinutes(dayPlanTasks: DayPlanTask[]): number {
  return dayPlanTasks.reduce((sum, t) => sum + t.time_estimate_minutes, 0)
}

export function formatDate(date: Date): string {
  return format(date, 'EEEE, MMMM d')
}

export function todayISODate(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function mapAuthError(error: { message?: string; code?: string } | null): string {
  if (!error) return 'An unexpected error occurred'
  const msg = (error.message || '').toLowerCase()
  if (msg.includes('invalid login') || msg.includes('invalid credentials') || msg.includes('wrong')) {
    return 'Wrong email or password'
  }
  if (msg.includes('email not confirmed')) {
    return 'Please confirm your email before logging in'
  }
  if (msg.includes('rate limit') || msg.includes('too many')) {
    return 'Too many attempts — please wait a moment'
  }
  if (msg.includes('network') || msg.includes('fetch')) {
    return 'Connection problem — please try again'
  }
  return error.message || 'Something went wrong'
}
