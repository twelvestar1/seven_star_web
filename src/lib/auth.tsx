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
import { DUMMY_USERS } from '../data/dummy'
import { ApiError, api } from './api'
import { USE_DUMMY_DATA } from './config'
import { roleHome, type RegisterRole, type UserRole } from './roles'

const DUMMY_SESSION_KEY = 'ss-dummy-role'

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
  /** Demo-only: sign in as a canned role when USE_DUMMY_DATA is true */
  loginAsDemo: (
    role: 'student' | 'parent' | 'company' | 'admin',
  ) => Promise<AuthUser>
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

function readDummySession(): AuthUser | null {
  if (!USE_DUMMY_DATA || typeof window === 'undefined') return null
  const role = window.localStorage.getItem(DUMMY_SESSION_KEY) as
    | keyof typeof DUMMY_USERS
    | null
  if (!role || !(role in DUMMY_USERS)) return null
  return DUMMY_USERS[role]
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (USE_DUMMY_DATA) {
      setUser(readDummySession())
      return
    }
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

  const loginAsDemo = useCallback(
    async (role: 'student' | 'parent' | 'company' | 'admin') => {
      if (!USE_DUMMY_DATA) {
        throw new Error('Demo login is only available when USE_DUMMY_DATA is true')
      }
      setError(null)
      const demoUser = DUMMY_USERS[role]
      window.localStorage.setItem(DUMMY_SESSION_KEY, role)
      setUser(demoUser)
      return demoUser
    },
    [],
  )

  const login = useCallback(
    async (body: { usernameOrEmail: string; password: string }) => {
      setError(null)
      if (USE_DUMMY_DATA) {
        const key = body.usernameOrEmail.trim().toLowerCase()
        const match = (Object.keys(DUMMY_USERS) as (keyof typeof DUMMY_USERS)[]).find(
          (role) => {
            const u = DUMMY_USERS[role]
            return (
              u.username.toLowerCase() === key ||
              u.email.toLowerCase() === key ||
              role === key
            )
          },
        )
        if (!match) {
          throw new ApiError(
            401,
            'Use a demo account: alex_star, jordan_parent, northline, or admin',
          )
        }
        return loginAsDemo(match)
      }

      const loggedIn = await api<UserEnvelope>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          emailOrUsername: body.usernameOrEmail,
          password: body.password,
        }),
      })
      const nextUser = unwrapUser(loggedIn)
      setUser(nextUser)
      return nextUser
    },
    [loginAsDemo],
  )

  const logout = useCallback(async () => {
    setError(null)
    if (USE_DUMMY_DATA) {
      window.localStorage.removeItem(DUMMY_SESSION_KEY)
      setUser(null)
      return
    }
    try {
      await api('/auth/logout', { method: 'POST' })
    } finally {
      setUser(null)
    }
  }, [])

  const register = useCallback(async (body: RegisterBody) => {
    setError(null)
    if (USE_DUMMY_DATA) {
      const role =
        body.role === 'student' || body.role === 'parent' || body.role === 'company'
          ? body.role
          : 'student'
      window.localStorage.setItem(DUMMY_SESSION_KEY, role)
      const demoUser: AuthUser = {
        ...DUMMY_USERS[role],
        username: body.username || DUMMY_USERS[role].username,
        email: body.email || DUMMY_USERS[role].email,
      }
      setUser(demoUser)
      return demoUser
    }
    const created = await api<UserEnvelope>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    })
    const nextUser = unwrapUser(created)
    setUser(nextUser)
    return nextUser
  }, [])

  const clearError = useCallback(() => setError(null), [])

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      refresh,
      login,
      loginAsDemo,
      logout,
      register,
      clearError,
    }),
    [
      user,
      loading,
      error,
      refresh,
      login,
      loginAsDemo,
      logout,
      register,
      clearError,
    ],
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
