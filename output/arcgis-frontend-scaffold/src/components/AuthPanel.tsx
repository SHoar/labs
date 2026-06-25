import { useState } from 'react'
import { useGenerateTokenMutation } from '../features/auth/authApi'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  authStarted,
  authSucceeded,
  authFailed,
  authLoggedOut,
} from '../features/auth/authSlice'
import { setAccessToken, clearAccessToken } from '../features/auth/tokenManager'

export function AuthPanel() {
  const dispatch = useAppDispatch()
  const { isAuthenticated, username, status, error } = useAppSelector((s) => s.auth)
  const [generateToken] = useGenerateTokenMutation()
  const [localUser, setLocalUser] = useState('')
  const [localPass, setLocalPass] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    dispatch(authStarted())
    try {
      const result = await generateToken({ username: localUser, password: localPass }).unwrap()
      const expiresAt = Date.now() + (result.expires ?? 3600) * 1000
      setAccessToken(result.token, expiresAt)
      dispatch(authSucceeded({ username: localUser, expiresAt }))
      setLocalPass('')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed'
      dispatch(authFailed(message))
    }
  }

  const handleLogout = () => {
    clearAccessToken()
    dispatch(authLoggedOut())
  }

  if (isAuthenticated) {
    return (
      <section className="panel auth-panel">
        <h2>Authentication</h2>
        <p className="auth-status">Signed in as <strong>{username}</strong></p>
        <button type="button" onClick={handleLogout} className="btn btn-secondary">
          Sign out
        </button>
      </section>
    )
  }

  return (
    <section className="panel auth-panel">
      <h2>Authentication</h2>
      <form onSubmit={handleLogin} className="auth-form">
        <label>
          Username
          <input
            type="text"
            value={localUser}
            onChange={(e) => setLocalUser(e.target.value)}
            autoComplete="username"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={localPass}
            onChange={(e) => setLocalPass(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
          {status === 'loading' ? 'Signing in…' : 'Sign in'}
        </button>
        {error && <p className="error-text">{error}</p>}
      </form>
    </section>
  )
}
