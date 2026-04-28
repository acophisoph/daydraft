import { useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import type { Task } from '@/types'
import { TaskCard } from './TaskCard'
import { PanelSkeleton } from '@/components/ui/Skeleton'

interface BacklogPanelProps {
  tasks: Task[]
  loading: boolean
  onAddTask: (title: string) => Promise<unknown>
  activeTaskId?: string | null
}

export function BacklogPanel({ tasks, loading, onAddTask, activeTaskId }: BacklogPanelProps) {
  const [inputValue, setInputValue] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const { setNodeRef, isOver } = useDroppable({ id: 'backlog-panel' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim()) return
    setIsAdding(true)
    await onAddTask(inputValue.trim())
    setInputValue('')
    setIsAdding(false)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <h2 className="text-sm font-semibold text-gray-700">
          Backlog
          <span className="ml-2 text-xs font-normal text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </h2>
      </div>

      <div className="px-4 pt-3 pb-2 shrink-0">
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder="Add a task…"
            disabled={isAdding}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </form>
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 overflow-y-auto px-4 pb-4 flex flex-col gap-2 min-h-0 transition-colors ${
          isOver ? 'bg-indigo-50/50' : ''
        }`}
      >
        {loading ? (
          <PanelSkeleton />
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <p className="text-sm text-gray-400">Your backlog is clear 🎉</p>
          </div>
        ) : (
          tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              isDragging={activeTaskId === `backlog-${task.id}`}
            />
          ))
        )}
      </div>
    </div>
  )
}
