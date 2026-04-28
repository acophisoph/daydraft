import { useEffect, useState } from 'react'
import { useAuthContext } from '@/contexts/AuthContext'

import { useTasks } from '@/hooks/useTasks'
import { useDayPlan } from '@/hooks/useDayPlan'
import { PlanningBoard } from '@/components/planning/PlanningBoard'
import { DayReviewModal } from '@/components/review/DayReviewModal'
import { AppShell } from '@/components/layout/AppShell'
import { supabase, table } from '@/lib/supabase'
import type { UserSettings, DayPlanTask, Task } from '@/types'
import { formatDate } from '@/lib/utils'

export function PlannerPage() {
  const { user } = useAuthContext()
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null)
  const [showReview, setShowReview] = useState(false)
  const [dayComplete, setDayComplete] = useState(false)

  const {
    backlogTasks,
    loading: tasksLoad,
    addTask,
    refetch: refetchTasks,
  } = useTasks(user?.id)

  const {
    dayPlan,
    dayPlanTasks,
    loading: planLoading,
    getTodaysPlan,
    getDayPlanTasks,
    addTaskToPlan,
    removeTaskFromPlan,
    completeTask,
    uncompleteTask,
    completePlan,
    updateTaskEstimate,
    reorderPlanTasks,
  } = useDayPlan(user?.id)

  useEffect(() => {
    if (!user) return

    const init = async () => {
      const plan = await getTodaysPlan()
      if (plan) {
        await getDayPlanTasks(plan.id)
        if (plan.completed_at) setDayComplete(true)
      }

      const { data } = await supabase
        .from(table('user_settings'))
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()
      if (data) setUserSettings(data)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const handleAddTaskToPlan = async (taskId: string, minutes: number, task?: Task) => {
    if (!dayPlan || !user) return
    await addTaskToPlan(dayPlan.id, taskId, user.id, minutes, task)
    refetchTasks()
  }

  const handleRemoveFromPlan = (dptId: string, taskId: string) => {
    removeTaskFromPlan(dptId, taskId)
    refetchTasks()
  }

  const handleCompleteTask = (dpt: DayPlanTask) => {
    completeTask(dpt.id, dpt.task_id)
    refetchTasks()
  }

  const handleUncompleteTask = (dpt: DayPlanTask) => {
    uncompleteTask(dpt.id, dpt.task_id)
    refetchTasks()
  }

  const handleCompletePlan = async (reflectionNote: string) => {
    if (!dayPlan) return
    await completePlan(dayPlan.id, reflectionNote)
    setShowReview(false)
    setDayComplete(true)
    refetchTasks()
  }

  if (dayComplete) {
    const completed = dayPlanTasks.filter(t => t.completed_at)
    const total = dayPlanTasks.length
    const pct = total > 0 ? Math.round((completed.length / total) * 100) : 0

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4">{pct === 100 ? '🎉' : '✅'}</div>
          <h1 className="text-2xl font-bold text-gray-900">Day complete!</h1>
          <p className="text-gray-500 mt-2 text-sm">
            {completed.length}/{total} tasks done · {pct}% completion rate
          </p>
          <p className="text-gray-400 text-xs mt-1">{formatDate(new Date())}</p>
          {dayPlan?.reflection_note && (
            <div className="mt-4 bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-3 text-sm text-indigo-800">
              <span className="font-medium">Tomorrow:</span> {dayPlan.reflection_note}
            </div>
          )}
          <button
            onClick={() => {
              setDayComplete(false)
              window.location.reload()
            }}
            className="mt-6 px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Plan tomorrow →
          </button>
        </div>
      </div>
    )
  }

  return (
    <AppShell>
      <div className="flex flex-col h-full">
        <PlanningBoard
          backlogTasks={backlogTasks}
          tasksLoading={tasksLoad}
          dayPlan={dayPlan}
          dayPlanTasks={dayPlanTasks}
          dayPlanLoading={planLoading}
          userSettings={userSettings}
          onAddTask={addTask}
          onAddTaskToPlan={handleAddTaskToPlan}
          onRemoveTaskFromPlan={handleRemoveFromPlan}
          onCompleteTask={handleCompleteTask}
          onUncompleteTask={handleUncompleteTask}
          onChangeEstimate={(dpt: DayPlanTask, m: number) => updateTaskEstimate(dpt.id, m)}
          onFinishDay={() => setShowReview(true)}
          onReorderPlanTasks={reorderPlanTasks}
        />
      </div>

      {showReview && dayPlan && (
        <DayReviewModal
          open={showReview}
          dayPlan={dayPlan}
          dayPlanTasks={dayPlanTasks}
          onConfirm={handleCompletePlan}
          onCancel={() => setShowReview(false)}
        />
      )}
    </AppShell>
  )
}
