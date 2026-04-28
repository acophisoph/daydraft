import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { DayPlanTask } from '@/types'
import { TimeBlock } from './TimeBlock'
import { NotificationPrompt } from './NotificationPrompt'
import { calculateStartTimes, formatDate, formatDuration, totalMinutes } from '@/lib/utils'
import { PanelSkeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import { useTaskNotifications } from '@/hooks/useTaskNotifications'

interface DayScheduleProps {
  dayPlanTasks: DayPlanTask[]
  dayStartTime: string
  loading: boolean
  planCompleted: boolean
  onCompleteTask: (dpt: DayPlanTask) => void
  onUncompleteTask: (dpt: DayPlanTask) => void
  onRemoveTask: (dpt: DayPlanTask) => void
  onChangeEstimate: (dpt: DayPlanTask, minutes: number) => void
  onFinishDay: () => void
  onReorder: (reordered: DayPlanTask[]) => void
}

export function DaySchedule({
  dayPlanTasks,
  dayStartTime,
  loading,
  planCompleted,
  onCompleteTask,
  onUncompleteTask,
  onRemoveTask,
  onChangeEstimate,
  onFinishDay,
}: DayScheduleProps) {
  const { setNodeRef, isOver } = useDroppable({ id: 'today-schedule' })
  const startTimes = calculateStartTimes(dayPlanTasks, dayStartTime)
  const { permission, requestPermission } = useTaskNotifications(dayPlanTasks, dayStartTime)
  const total = totalMinutes(dayPlanTasks)
  const completedCount = dayPlanTasks.filter(t => t.completed_at).length

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-sm font-semibold text-gray-700">{formatDate(new Date())}</h2>
          {dayPlanTasks.length > 0 && (
            <p className="text-xs text-gray-400 mt-0.5">
              {dayPlanTasks.length} task{dayPlanTasks.length !== 1 ? 's' : ''} · {formatDuration(total)} planned
            </p>
          )}
        </div>
        {!planCompleted && dayPlanTasks.length > 0 && (
          <Button
            variant="secondary"
            size="sm"
            onClick={onFinishDay}
          >
            Finish Day
          </Button>
        )}
        {planCompleted && (
          <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-200">
            Day complete ✓
          </span>
        )}
      </div>

      {permission === 'default' && dayPlanTasks.length > 0 && (
        <NotificationPrompt onEnable={requestPermission} />
      )}

      <SortableContext
        items={dayPlanTasks.map(t => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div
          ref={setNodeRef}
          className={`flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2 min-h-0 transition-colors ${
            isOver ? 'bg-indigo-50/60' : ''
          }`}
        >
          {loading ? (
            <PanelSkeleton />
          ) : dayPlanTasks.length === 0 ? (
            <div className={`flex flex-col items-center justify-center h-40 text-center rounded-xl border-2 border-dashed transition-colors ${
              isOver ? 'border-indigo-300 bg-indigo-50' : 'border-gray-200'
            }`}>
              <p className="text-sm text-gray-400">Drag tasks here to plan your day</p>
              <p className="text-xs text-gray-300 mt-1">or use Ctrl+K to add a task</p>
            </div>
          ) : (
            dayPlanTasks.map(dpt => (
              <TimeBlock
                key={dpt.id}
                dpt={dpt}
                startTime={startTimes[dpt.id] || '—'}
                onComplete={() => onCompleteTask(dpt)}
                onUncomplete={() => onUncompleteTask(dpt)}
                onRemove={() => onRemoveTask(dpt)}
                onChangeEstimate={(m) => onChangeEstimate(dpt, m)}
              />
            ))
          )}
        </div>
      </SortableContext>

      {dayPlanTasks.length > 0 && (
        <div className="px-4 py-2 border-t border-gray-100 text-xs text-gray-400 flex items-center gap-2 shrink-0">
          <span className="text-green-500">✓</span>
          {completedCount} / {dayPlanTasks.length} done
        </div>
      )}
    </div>
  )
}
