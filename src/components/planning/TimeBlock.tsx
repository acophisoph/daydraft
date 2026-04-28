import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { DayPlanTask } from '@/types'
import { formatDuration } from '@/lib/utils'

const QUICK_ESTIMATES = [15, 30, 60, 120, 240]

interface TimeBlockProps {
  dpt: DayPlanTask
  startTime: string
  onComplete: () => void
  onUncomplete: () => void
  onRemove: () => void
  onChangeEstimate: (minutes: number) => void
}

export function TimeBlock({ dpt, startTime, onComplete, onUncomplete, onRemove, onChangeEstimate }: TimeBlockProps) {
  const [showEstimates, setShowEstimates] = useState(false)
  const [customMinutes, setCustomMinutes] = useState('')

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: dpt.id,
    data: { dpt },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const isCompleted = !!dpt.completed_at
  const task = dpt.task

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const mins = parseInt(customMinutes)
    if (mins > 0 && mins <= 480) {
      onChangeEstimate(mins)
      setCustomMinutes('')
      setShowEstimates(false)
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-stretch gap-0 rounded-lg border overflow-hidden transition-all duration-100 ${
        isDragging ? 'opacity-40 shadow-lg' : ''
      } ${isCompleted ? 'border-gray-100 bg-gray-50' : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'}`}
    >
      <div className={`w-1 shrink-0 ${isCompleted ? 'bg-green-400' : 'bg-indigo-400'}`} />

      <div className="flex-1 px-3 py-2.5">
        <div className="flex items-start gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 shrink-0 font-mono">{startTime}</span>
              <p className={`text-sm truncate ${isCompleted ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                {task?.title || 'Unknown task'}
              </p>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <button
                onClick={() => setShowEstimates(!showEstimates)}
                className={`text-xs px-1.5 py-0.5 rounded transition-colors ${
                  isCompleted
                    ? 'text-gray-300'
                    : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer'
                }`}
                disabled={isCompleted}
              >
                {formatDuration(dpt.time_estimate_minutes)}
              </button>
            </div>

            {showEstimates && !isCompleted && (
              <div className="flex items-center gap-1 mt-2 flex-wrap">
                {QUICK_ESTIMATES.map(m => (
                  <button
                    key={m}
                    onClick={() => { onChangeEstimate(m); setShowEstimates(false) }}
                    className={`text-xs px-2 py-1 rounded border transition-colors ${
                      dpt.time_estimate_minutes === m
                        ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                        : 'border-gray-200 text-gray-600 hover:border-indigo-300'
                    }`}
                  >
                    {formatDuration(m)}
                  </button>
                ))}
                <form onSubmit={handleCustomSubmit} className="flex items-center gap-1">
                  <input
                    type="number"
                    value={customMinutes}
                    onChange={e => setCustomMinutes(e.target.value)}
                    placeholder="min"
                    min="1"
                    max="480"
                    className="w-14 text-xs px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-indigo-400"
                  />
                  <button type="submit" className="text-xs text-indigo-600 hover:underline">ok</button>
                </form>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
            {isCompleted ? (
              <button
                onClick={onUncomplete}
                title="Mark as incomplete"
                className="p-1 rounded text-green-500 hover:bg-green-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </button>
            ) : (
              <button
                onClick={onComplete}
                title="Mark complete"
                className="p-1 rounded text-gray-300 hover:text-green-500 hover:bg-green-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </button>
            )}
            <button
              onClick={onRemove}
              title="Remove from plan"
              className="p-1 rounded text-gray-300 hover:text-red-400 hover:bg-red-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          <div
            {...listeners}
            {...attributes}
            className="p-1 cursor-grab active:cursor-grabbing text-gray-200 hover:text-gray-400 shrink-0"
            title="Drag to reorder"
          >
            <svg className="w-3 h-3" viewBox="0 0 12 12" fill="currentColor">
              <circle cx="4" cy="3" r="1" /><circle cx="8" cy="3" r="1" />
              <circle cx="4" cy="6" r="1" /><circle cx="8" cy="6" r="1" />
              <circle cx="4" cy="9" r="1" /><circle cx="8" cy="9" r="1" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
