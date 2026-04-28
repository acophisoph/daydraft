import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import type { Task } from '@/types'

interface TaskCardProps {
  task: Task
  isDragging?: boolean
}

export function TaskCard({ task, isDragging }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: `backlog-${task.id}`,
    data: { task },
  })

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`group bg-white border border-gray-200 rounded-lg px-3 py-2.5 cursor-grab active:cursor-grabbing transition-all duration-100 select-none ${
        isDragging ? 'opacity-40' : 'hover:shadow-sm hover:border-gray-300'
      }`}
    >
      <p className="text-sm text-gray-900 truncate">{task.title}</p>
      {task.notes && (
        <p className="text-xs text-gray-400 truncate mt-0.5">{task.notes}</p>
      )}
    </div>
  )
}
