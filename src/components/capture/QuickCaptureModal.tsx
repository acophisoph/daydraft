import { useState, useRef, useEffect } from 'react'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/contexts/ToastContext'

interface QuickCaptureModalProps {
  open: boolean
  onClose: () => void
  onAddTask: (title: string) => Promise<unknown>
}

export function QuickCaptureModal({ open, onClose, onAddTask }: QuickCaptureModalProps) {
  const [value, setValue] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { addToast } = useToast()

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        setValue('')
        inputRef.current?.focus()
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!value.trim() || loading) return
    setLoading(true)
    await onAddTask(value.trim())
    setLoading(false)
    onClose()
    addToast('Task added to backlog', 'success')
  }

  return (
    <Modal open={open} onClose={onClose} className="max-w-lg">
      <form onSubmit={handleSubmit} className="p-4">
        <div className="flex items-center gap-3">
          <div className="text-xs font-medium text-gray-400 shrink-0 bg-gray-100 px-2 py-1 rounded">
            ⌘K
          </div>
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder="Add a task to your backlog…"
            disabled={loading}
            className="flex-1 text-sm text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent"
          />
          <button
            type="submit"
            disabled={!value.trim() || loading}
            className="shrink-0 text-xs font-medium text-indigo-600 hover:text-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? 'Adding…' : 'Add'}
          </button>
        </div>
        <p className="text-xs text-gray-300 mt-2">Press Enter to save · Escape to close</p>
      </form>
    </Modal>
  )
}
