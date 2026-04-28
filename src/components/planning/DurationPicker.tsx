import { useState } from 'react'
import { formatDuration } from '@/lib/utils'

const QUICK_ESTIMATES = [15, 30, 60, 120, 240]

interface DurationPickerProps {
  onConfirm: (minutes: number) => void
  onCancel: () => void
  taskTitle?: string
}

export function DurationPicker({ onConfirm, onCancel, taskTitle }: DurationPickerProps) {
  const [selected, setSelected] = useState(30)
  const [customMinutes, setCustomMinutes] = useState('')
  const [showCustom, setShowCustom] = useState(false)

  const handleConfirm = () => {
    if (showCustom) {
      const mins = parseInt(customMinutes)
      if (mins > 0 && mins <= 480) onConfirm(mins)
    } else {
      onConfirm(selected)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/30" onClick={onCancel} />
      <div className="relative bg-white rounded-xl shadow-xl p-5 w-full max-w-xs modal-enter">
        <p className="text-sm font-medium text-gray-700 mb-1">How long for this task?</p>
        {taskTitle && <p className="text-xs text-gray-400 truncate mb-3">"{taskTitle}"</p>}
        <div className="flex flex-wrap gap-2 mb-4">
          {QUICK_ESTIMATES.map(m => (
            <button
              key={m}
              onClick={() => { setSelected(m); setShowCustom(false) }}
              className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                selected === m && !showCustom
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-medium'
                  : 'border-gray-200 text-gray-700 hover:border-indigo-300'
              }`}
            >
              {formatDuration(m)}
            </button>
          ))}
          <button
            onClick={() => setShowCustom(!showCustom)}
            className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
              showCustom
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                : 'border-gray-200 text-gray-600 hover:border-indigo-300'
            }`}
          >
            Custom
          </button>
        </div>
        {showCustom && (
          <div className="flex items-center gap-2 mb-4">
            <input
              type="number"
              value={customMinutes}
              onChange={e => setCustomMinutes(e.target.value)}
              placeholder="minutes"
              min="1"
              max="480"
              autoFocus
              className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <span className="text-sm text-gray-500">min</span>
          </div>
        )}
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
          >
            Add to plan
          </button>
        </div>
      </div>
    </div>
  )
}
