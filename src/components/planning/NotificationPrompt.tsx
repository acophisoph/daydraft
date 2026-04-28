import { useState } from 'react'

interface NotificationPromptProps {
  onEnable: () => void
}

export function NotificationPrompt({ onEnable }: NotificationPromptProps) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  return (
    <div className="mx-4 mt-2 mb-1 flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2 text-xs">
      <span className="text-indigo-400 shrink-0">🔔</span>
      <span className="text-indigo-700 flex-1">Get reminded when your tasks start</span>
      <button
        onClick={onEnable}
        className="shrink-0 font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
      >
        Enable
      </button>
      <button
        onClick={() => setDismissed(true)}
        className="shrink-0 text-indigo-300 hover:text-indigo-500 transition-colors ml-1"
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  )
}
