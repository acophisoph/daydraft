import { useState, useCallback } from 'react'
import type { DayPlan, DayPlanTask } from '@/types'
import { supabase, table } from '@/lib/supabase'
import { todayISODate } from '@/lib/utils'
import { useToast } from '@/contexts/ToastContext'

export function useDayPlan(userId: string | undefined) {
  const [dayPlan, setDayPlan] = useState<DayPlan | null>(null)
  const [dayPlanTasks, setDayPlanTasks] = useState<DayPlanTask[]>([])
  const [loading, setLoading] = useState(false)
  const { addToast } = useToast()

  const getTodaysPlan = useCallback(async (): Promise<DayPlan | null> => {
    if (!userId) return null
    setLoading(true)
    try {
      const today = todayISODate()
      const { data: existing } = await supabase
        .from(table('day_plans'))
        .select('*')
        .eq('user_id', userId)
        .eq('plan_date', today)
        .maybeSingle()

      if (existing) {
        setDayPlan(existing)
        return existing
      }

      const { data: created, error } = await supabase
        .from(table('day_plans'))
        .insert({ user_id: userId, plan_date: today })
        .select()
        .single()
      if (error) throw error
      setDayPlan(created)
      return created
    } catch {
      addToast('Failed to load today\'s plan', 'error')
      return null
    } finally {
      setLoading(false)
    }
  }, [userId, addToast])

  const getDayPlanTasks = useCallback(async (planId: string) => {
    try {
      const { data, error } = await supabase
        .from(table('day_plan_tasks'))
        .select(`*, task:${table('tasks')}(*)`)
        .eq('plan_id', planId)
        .order('position')
      if (error) throw error
      const typed = (data || []) as unknown as DayPlanTask[]
      setDayPlanTasks(typed)
      return typed
    } catch {
      addToast('Failed to load plan tasks', 'error')
      return []
    }
  }, [addToast])

  const addTaskToPlan = useCallback(async (
    planId: string,
    taskId: string,
    userId: string,
    timeEstimate: number,
    task?: DayPlanTask['task']
  ) => {
    const maxPos = dayPlanTasks.reduce((m, t) => Math.max(m, t.position), -1)
    const optimistic: DayPlanTask = {
      id: `temp-${Date.now()}`,
      plan_id: planId,
      task_id: taskId,
      user_id: userId,
      time_estimate_minutes: timeEstimate,
      position: maxPos + 1,
      task,
    }
    setDayPlanTasks(prev => [...prev, optimistic])
    try {
      const { data, error } = await supabase
        .from(table('day_plan_tasks'))
        .insert({
          plan_id: planId,
          task_id: taskId,
          user_id: userId,
          time_estimate_minutes: timeEstimate,
          position: maxPos + 1,
        })
        .select(`*, task:${table('tasks')}(*)`)
        .single()
      if (error) throw error
      await supabase.from(table('tasks')).update({ status: 'today' }).eq('id', taskId)
      const typed = data as unknown as DayPlanTask
      setDayPlanTasks(prev => prev.map(t => t.id === optimistic.id ? typed : t))
      return typed
    } catch {
      setDayPlanTasks(prev => prev.filter(t => t.id !== optimistic.id))
      addToast('Failed to add task to plan', 'error')
      return null
    }
  }, [dayPlanTasks, addToast])

  const removeTaskFromPlan = useCallback(async (dayPlanTaskId: string, taskId: string) => {
    const prev = [...dayPlanTasks]
    setDayPlanTasks(p => p.filter(t => t.id !== dayPlanTaskId))
    try {
      const { error } = await supabase.from(table('day_plan_tasks')).delete().eq('id', dayPlanTaskId)
      if (error) throw error
      await supabase.from(table('tasks')).update({ status: 'backlog' }).eq('id', taskId)
    } catch {
      setDayPlanTasks(prev)
      addToast('Failed to remove task', 'error')
    }
  }, [dayPlanTasks, addToast])

  const completeTask = useCallback(async (dayPlanTaskId: string, taskId: string) => {
    const now = new Date().toISOString()
    setDayPlanTasks(prev =>
      prev.map(t => t.id === dayPlanTaskId ? { ...t, completed_at: now } : t)
    )
    try {
      await supabase.from(table('day_plan_tasks')).update({ completed_at: now }).eq('id', dayPlanTaskId)
      await supabase.from(table('tasks')).update({ status: 'done' }).eq('id', taskId)
    } catch {
      setDayPlanTasks(prev =>
        prev.map(t => t.id === dayPlanTaskId ? { ...t, completed_at: undefined } : t)
      )
      addToast('Failed to complete task', 'error')
    }
  }, [addToast])

  const uncompleteTask = useCallback(async (dayPlanTaskId: string, taskId: string) => {
    setDayPlanTasks(prev =>
      prev.map(t => t.id === dayPlanTaskId ? { ...t, completed_at: undefined } : t)
    )
    try {
      await supabase.from(table('day_plan_tasks')).update({ completed_at: null }).eq('id', dayPlanTaskId)
      await supabase.from(table('tasks')).update({ status: 'today' }).eq('id', taskId)
    } catch {
      addToast('Failed to uncomplete task', 'error')
    }
  }, [addToast])

  const completePlan = useCallback(async (planId: string, reflectionNote: string) => {
    try {
      const now = new Date().toISOString()
      const { error } = await supabase
        .from(table('day_plans'))
        .update({ completed_at: now, reflection_note: reflectionNote })
        .eq('id', planId)
      if (error) throw error

      const incomplete = dayPlanTasks.filter((t: DayPlanTask) => !t.completed_at)
      await Promise.all(
        incomplete.map(t =>
          supabase.from(table('tasks')).update({ status: 'backlog' }).eq('id', t.task_id)
        )
      )
      setDayPlan(prev => prev ? { ...prev, completed_at: now, reflection_note: reflectionNote } : null)
      return true
    } catch {
      addToast('Failed to complete day', 'error')
      return false
    }
  }, [dayPlanTasks, addToast])

  const updateTaskEstimate = useCallback(async (dayPlanTaskId: string, minutes: number) => {
    setDayPlanTasks(prev =>
      prev.map(t => t.id === dayPlanTaskId ? { ...t, time_estimate_minutes: minutes } : t)
    )
    try {
      const { error } = await supabase
        .from(table('day_plan_tasks'))
        .update({ time_estimate_minutes: minutes })
        .eq('id', dayPlanTaskId)
      if (error) throw error
    } catch {
      addToast('Failed to update estimate', 'error')
    }
  }, [addToast])

  const reorderPlanTasks = useCallback(async (reordered: DayPlanTask[]) => {
    setDayPlanTasks(reordered)
    try {
      await Promise.all(
        reordered.map((t, i) =>
          supabase.from(table('day_plan_tasks')).update({ position: i }).eq('id', t.id)
        )
      )
    } catch {
      addToast('Failed to reorder tasks', 'error')
    }
  }, [addToast])

  return {
    dayPlan,
    dayPlanTasks,
    loading,
    getTodaysPlan,
    getDayPlanTasks,
    addTaskToPlan,
    removeTaskFromPlan,
    completeTask,
    uncompleteTask,
    completePlan,
    updateTaskEstimate,
    reorderPlanTasks,
  }
}
