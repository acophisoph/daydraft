import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthContext } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { mapAuthError } from '@/lib/utils'

export function LoginForm() {
  const { signIn } = useAuthContext()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email.includes('@')) return setError('Enter a valid email address')
    if (password.length < 8) return setError('Password must be at least 8 characters')

    setLoading(true)
    try {
      const result = await signIn(email, password)
      const authError = (result as { error: { message?: string } | null }).error
      if (authError) {
        setError(mapAuthError(authError))
      } else {
        navigate('/plan')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="Email"
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="you@example.com"
        required
        autoComplete="email"
      />
      <Input
        label="Password"
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        placeholder="••••••••"
        required
        autoComplete="current-password"
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <Button type="submit" loading={loading} className="w-full mt-1">
        Sign in
      </Button>
      <p className="text-center text-sm text-gray-500">
        No account?{' '}
        <Link to="/signup" className="text-indigo-600 hover:underline font-medium">
          Sign up free
        </Link>
      </p>
    </form>
  )
}
