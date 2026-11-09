import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { ApiError, api } from './api'
import { roleHome, type RegisterRole, type UserRole } from './roles'

export type AuthUser = {
  id: string
  username: string
  email: string
  role: UserRole
  status?: string
  emailVerifiedAt?: string | null
}

type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  login: (body: {
    usernameOrEmail: string
    password: string
  }) => Promise<AuthUser>
  logout: () => Promise<void>
  register: (body: RegisterBody) => Promise<AuthUser>
  clearError: () => void
}

export type RegisterBody = {
  role: RegisterRole
  username: string
  email: string
  password: string
  displayName?: string
  dateOfBirth?: string
  major?: string
  strengths?: string
  lastCreativeProject?: string
  parentEmail?: string
  declaredAdult?: boolean
  inviteToken?: string
  companyName?: string
  website?: string
  details?: string
}

type UserEnvelope = { user: AuthUser }

function unwrapUser(data: AuthUser | UserEnvelope): AuthUser {
  if (data && typeof data === 'object' && 'user' in data) {
    return data.user
  }
  return data as AuthUser
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const me = await api<UserEnvelope>('/auth/me')
      setUser(unwrapUser(me))
    } catch (e) {
      if (e instanceof ApiError && (e.status === 401 || e.status === 404)) {
        setUser(null)
      } else {
        setUser(null)
      }
    }
  }, [])

  useEffect(() => {
    void (async () => {
      setLoading(true)
      await refresh()
      setLoading(false)
    })()
  }, [refresh])

  const login = useCallback(
    async (body: { usernameOrEmail: string; password: string }) => {
      setError(null)
      const loggedIn = await api<UserEnvelope>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          emailOrUsername: body.usernameOrEmail,
          password: body.password,
        }),
      })
      const user = unwrapUser(loggedIn)
      setUser(user)
      return user
    },
    [],
  )

  const logout = useCallback(async () => {
    setError(null)
    try {
      await api('/auth/logout', { method: 'POST' })
    } finally {
      setUser(null)
    }
  }, [])

  const register = useCallback(async (body: RegisterBody) => {
    setError(null)
    const created = await api<UserEnvelope>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    })
    const user = unwrapUser(created)
    setUser(user)
    return user
  }, [])

  const clearError = useCallback(() => setError(null), [])

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      refresh,
      login,
      logout,
      register,
      clearError,
    }),
    [user, loading, error, refresh, login, logout, register, clearError],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}

export function useRoleHome(): string {
  const { user } = useAuth()
  return user ? roleHome(user.role) : '/'
}

export function RequireAuth({
  children,
  roles,
}: {
  children: ReactNode
  roles?: UserRole[]
}) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-ink-muted">Loading…</div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />
  }

  return children
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 text-ink-muted">Loading…</div>
    )
  }

  if (user) {
    return <Navigate to={roleHome(user.role)} replace />
  }

  return children
}
