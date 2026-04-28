import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthContext } from '@/contexts/AuthContext'

export function Header() {
  const { user, signOut } = useAuthContext()
  const [menuOpen, setMenuOpen] = useState(false)

  const initials = user?.email?.[0]?.toUpperCase() || '?'

  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white shrink-0">
      <Link to="/plan" className="text-sm font-semibold text-gray-900 tracking-tight">
        DayDraft
      </Link>
      <div className="relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center hover:bg-indigo-700 transition-colors"
        >
          {initials}
        </button>
        {menuOpen && (
          <div className="absolute right-0 top-10 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[160px] overflow-hidden">
            <div className="px-3 py-2 border-b border-gray-100">
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
            <Link
              to="/settings"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Settings
            </Link>
            <button
              onClick={() => { signOut(); setMenuOpen(false) }}
              className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
