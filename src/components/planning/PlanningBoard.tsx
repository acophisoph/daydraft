import { useState, useCallback } from 'react'
import {
  DndContext,
  type DragStartEvent,
  type DragEndEvent,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import type { Task, DayPlan, DayPlanTask, UserSettings } from '@/types'
import { BacklogPanel } from '@/components/tasks/BacklogPanel'
import { DaySchedule } from './DaySchedule'
import { DurationPicker } from './DurationPicker'
import { QuickCaptureModal } from '@/components/capture/QuickCaptureModal'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'

interface PlanningBoardProps {
  backlogTasks: Task[]
  tasksLoading: boolean
  dayPlan: DayPlan | null
  dayPlanTasks: DayPlanTask[]
  dayPlanLoading: boolean
  userSettings: UserSettings | null
  onAddTask: (title: string) => Promise<unknown>
  onAddTaskToPlan: (taskId: string, minutes: number, task?: Task) => Promise<unknown>
  onRemoveTaskFromPlan: (dptId: string, taskId: string) => void
  onCompleteTask: (dpt: DayPlanTask) => void
  onUncompleteTask: (dpt: DayPlanTask) => void
  onChangeEstimate: (dpt: DayPlanTask, minutes: number) => void
  onFinishDay: () => void
  onReorderPlanTasks: (reordered: DayPlanTask[]) => void
}

export function PlanningBoard({
  backlogTasks,
  tasksLoading,
  dayPlan,
  dayPlanTasks,
  dayPlanLoading,
  userSettings,
  onAddTask,
  onAddTaskToPlan,
  onRemoveTaskFromPlan,
  onCompleteTask,
  onUncompleteTask,
  onChangeEstimate,
  onFinishDay,
  onReorderPlanTasks,
}: PlanningBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [pendingTask, setPendingTask] = useState<Task | null>(null)
  const [showCapture, setShowCapture] = useState(false)
  const [activeTab, setActiveTab] = useState<'backlog' | 'today'>('today')

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  useKeyboardShortcuts({
    'cmd+k': useCallback(() => setShowCapture(true), []),
  })

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const activeIdStr = active.id as string
    const overIdStr = over.id as string

    if (activeIdStr.startsWith('backlog-')) {
      if (overIdStr === 'today-schedule' || dayPlanTasks.some(t => t.id === overIdStr)) {
        const task = active.data.current?.task as Task | undefined
        if (task) setPendingTask(task)
      }
    } else {
      const dpts = [...dayPlanTasks]
      const oldIndex = dpts.findIndex(t => t.id === activeIdStr)
      const newIndex = dpts.findIndex(t => t.id === overIdStr)
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        onReorderPlanTasks(arrayMove(dpts, oldIndex, newIndex))
      }
    }
  }

  const activeTask = activeId?.startsWith('backlog-')
    ? backlogTasks.find(t => `backlog-${t.id}` === activeId)
    : null

  const handleDurationConfirm = async (minutes: number) => {
    if (!pendingTask) return
    await onAddTaskToPlan(pendingTask.id, minutes, pendingTask)
    setPendingTask(null)
  }

  const planCompleted = !!dayPlan?.completed_at

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {/* Mobile tab switcher */}
        <div className="md:hidden flex border-b border-gray-200 shrink-0">
          {(['backlog', 'today'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'backlog' ? `Backlog (${backlogTasks.length})` : 'Today'}
            </button>
          ))}
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Backlog panel */}
          <div className={`md:flex flex-col w-full md:w-1/3 border-r border-gray-100 min-h-0 ${
            activeTab === 'backlog' ? 'flex' : 'hidden'
          }`}>
            <BacklogPanel
              tasks={backlogTasks}
              loading={tasksLoading}
              onAddTask={onAddTask}
              activeTaskId={activeId}
            />
          </div>

          {/* Today's schedule */}
          <div className={`md:flex flex-col w-full md:w-2/3 min-h-0 ${
            activeTab === 'today' ? 'flex' : 'hidden'
          }`}>
            <DaySchedule
              dayPlanTasks={dayPlanTasks}
              dayStartTime={userSettings?.day_start_time || '09:00:00'}
              loading={dayPlanLoading}
              planCompleted={planCompleted}
              onCompleteTask={onCompleteTask}
              onUncompleteTask={onUncompleteTask}
              onRemoveTask={(dpt) => onRemoveTaskFromPlan(dpt.id, dpt.task_id)}
              onChangeEstimate={onChangeEstimate}
              onFinishDay={onFinishDay}
              onReorder={onReorderPlanTasks}
            />
          </div>
        </div>

        <DragOverlay>
          {activeTask && (
            <div className="bg-white border border-indigo-300 rounded-lg px-3 py-2.5 shadow-lg text-sm text-gray-900 opacity-90 rotate-1">
              {activeTask.title}
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {pendingTask && (
        <DurationPicker
          taskTitle={pendingTask.title}
          onConfirm={handleDurationConfirm}
          onCancel={() => setPendingTask(null)}
        />
      )}

      <QuickCaptureModal
        open={showCapture}
        onClose={() => setShowCapture(false)}
        onAddTask={onAddTask}
      />
    </>
  )
}
