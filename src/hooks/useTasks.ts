import { useState, useEffect, useCallback } from 'react'
import type { Task, TaskStatus } from '@/types'
import { supabase, table } from '@/lib/supabase'
import { useToast } from '@/contexts/ToastContext'

export function useTasks(userId: string | undefined) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { addToast } = useToast()

  const fetchTasks = useCallback(async () => {
    if (!userId) return
    try {
      const { data, error } = await supabase
        .from(table('tasks'))
        .select('*')
        .eq('user_id', userId)
        .order('position')
      if (error) throw error
      setTasks(data || [])
    } catch (err: unknown) {
      const msg = (err as Error).message || 'Failed to load tasks'
      setError(msg)
      addToast('Connection problem — please try again', 'error')
    } finally {
      setLoading(false)
    }
  }, [userId, addToast])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTasks()
  }, [fetchTasks])

  const addTask = useCallback(async (title: string): Promise<Task | null> => {
    if (!userId || !title.trim()) return null
    const maxPos = tasks.reduce((m, t) => Math.max(m, t.position), -1)
    const optimisticTask: Task = {
      id: `temp-${Date.now()}`,
      user_id: userId,
      title: title.trim(),
      status: 'backlog',
      position: maxPos + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    setTasks(prev => [...prev, optimisticTask])
    try {
      const { data, error } = await supabase
        .from(table('tasks'))
        .insert({ user_id: userId, title: title.trim(), status: 'backlog', position: maxPos + 1 })
        .select()
        .single()
      if (error) throw error
      setTasks(prev => prev.map(t => t.id === optimisticTask.id ? data : t))
      return data
    } catch {
      setTasks(prev => prev.filter(t => t.id !== optimisticTask.id))
      addToast('Failed to add task', 'error')
      return null
    }
  }, [userId, tasks, addToast])

  const updateTask = useCallback(async (taskId: string, updates: Partial<Task>) => {
    const prev = tasks.find(t => t.id === taskId)
    if (!prev) return
    setTasks(t => t.map(task => task.id === taskId ? { ...task, ...updates } : task))
    try {
      const { error } = await supabase
        .from(table('tasks'))
        .update(updates)
        .eq('id', taskId)
      if (error) throw error
    } catch {
      setTasks(t => t.map(task => task.id === taskId ? prev : task))
      addToast('Failed to update task', 'error')
    }
  }, [tasks, addToast])

  const deleteTask = useCallback(async (taskId: string) => {
    const prev = [...tasks]
    setTasks(t => t.filter(task => task.id !== taskId))
    try {
      const { error } = await supabase.from(table('tasks')).delete().eq('id', taskId)
      if (error) throw error
    } catch {
      setTasks(prev)
      addToast('Failed to delete task', 'error')
    }
  }, [tasks, addToast])

  const moveTask = useCallback(async (taskId: string, newStatus: TaskStatus) => {
    const statusTasks = tasks.filter(t => t.status === newStatus)
    const newPos = statusTasks.length
    await updateTask(taskId, { status: newStatus, position: newPos })
  }, [tasks, updateTask])

  const reorderTasks = useCallback(async (reordered: Task[]) => {
    setTasks(prev => {
      const others = prev.filter(t => !reordered.some(r => r.id === t.id))
      return [...others, ...reordered].sort((a, b) => {
        if (a.status === b.status) return a.position - b.position
        return 0
      })
    })
    try {
      await Promise.all(
        reordered.map((t, i) =>
          supabase.from(table('tasks')).update({ position: i }).eq('id', t.id)
        )
      )
    } catch {
      addToast('Failed to reorder tasks', 'error')
    }
  }, [addToast])

  return {
    tasks,
    backlogTasks: tasks.filter(t => t.status === 'backlog').sort((a, b) => a.position - b.position),
    todayTasks: tasks.filter(t => t.status === 'today').sort((a, b) => a.position - b.position),
    doneTasks: tasks.filter(t => t.status === 'done').sort((a, b) => a.position - b.position),
    loading,
    error,
    addTask,
    updateTask,
    deleteTask,
    moveTask,
    reorderTasks,
    refetch: fetchTasks,
  }
}
