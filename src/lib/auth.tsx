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
import { PublicShell } from '../components/layout/PublicShell'
import { LoadingBlock } from '../components/ui/Spinner'
import { APP_CONFIG } from '../config/app'
import { DUMMY_USERS } from '../data/dummy'
import { ApiError, api, idempotencyKey } from './api'
import { USE_DUMMY_DATA } from './config'
import { roleHome, type RegisterRole, type UserRole } from './roles'
import {
  clearAuthTokens,
  getRefreshToken,
  hasStoredAuthTokens,
} from './sessionToken'

const DUMMY_SESSION_KEY = 'ss-dummy-role'

export type AuthUser = {
  id: string
  username: string
  email: string
  role: UserRole
  status?: string
  emailVerifiedAt?: string | null
  isEmailVerified?: boolean
  isTwoFaEnabled?: boolean
  isPremium?: boolean
}

export type OtpChallenge = {
  requiresOtp: true
  challengeId: string
  emailHint: string
  message: string
}

export type LoginResult = AuthUser | OtpChallenge

type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  login: (body: {
    usernameOrEmail: string
    password: string
  }) => Promise<LoginResult>
  loginAsDemo: (
    role: 'student' | 'parent' | 'company' | 'admin',
  ) => Promise<AuthUser>
  verifyOtp: (body: {
    challengeId: string
    code: string
  }) => Promise<AuthUser>
  resendOtp: (challengeId: string) => Promise<OtpChallenge>
  logout: () => Promise<void>
  register: (body: RegisterBody) => Promise<LoginResult>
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
  acceptedTerms?: boolean
}

type UserEnvelope = { user: AuthUser }

function isOtpChallenge(data: unknown): data is OtpChallenge {
  return (
    !!data &&
    typeof data === 'object' &&
    'requiresOtp' in data &&
    (data as OtpChallenge).requiresOtp === true
  )
}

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

function isStaffRole(role: string) {
  return role === 'admin' || role === 'moderator'
}

async function rejectStaffOnMainApp(user: AuthUser) {
  if (!isStaffRole(user.role)) return
  const refreshToken = getRefreshToken()
  await api('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({ refreshToken: refreshToken ?? undefined }),
  }).catch(() => undefined)
  clearAuthTokens()
  throw new ApiError(
    403,
    'Admin accounts cannot sign in here. Please use the admin portal.',
  )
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
    if (!hasStoredAuthTokens()) {
      setUser(null)
      return
    }
    try {
      const me = await api<UserEnvelope>('/auth/me', {
        signal: AbortSignal.timeout(25_000),
      })
      const nextUser = unwrapUser(me)
      if (isStaffRole(nextUser.role)) {
        clearAuthTokens()
        setUser(null)
        return
      }
      setUser(nextUser)
    } catch {
      setUser(null)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      setLoading(true)
      try {
        await refresh()
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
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
        const match = (
          Object.keys(DUMMY_USERS) as (keyof typeof DUMMY_USERS)[]
        ).find((role) => {
          const u = DUMMY_USERS[role]
          return (
            u.username.toLowerCase() === key ||
            u.email.toLowerCase() === key ||
            role === key
          )
        })
        if (!match) {
          throw new ApiError(
            401,
            'Use a demo account: alex_star, jordan_parent, northline, or admin',
          )
        }
        return loginAsDemo(match)
      }

      const result = await api<UserEnvelope | OtpChallenge>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          emailOrUsername: body.usernameOrEmail,
          password: body.password,
          portal: 'main',
        }),
      })
      if (isOtpChallenge(result)) return result
      const nextUser = unwrapUser(result)
      await rejectStaffOnMainApp(nextUser)
      setUser(nextUser)
      return nextUser
    },
    [loginAsDemo],
  )

  const verifyOtp = useCallback(
    async (body: { challengeId: string; code: string }) => {
      setError(null)
      const result = await api<UserEnvelope>('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify(body),
      })
      const nextUser = unwrapUser(result)
      await rejectStaffOnMainApp(nextUser)
      setUser(nextUser)
      return nextUser
    },
    [],
  )

  const resendOtp = useCallback(async (challengeId: string) => {
    setError(null)
    return api<OtpChallenge>('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ challengeId }),
    })
  }, [])

  const logout = useCallback(async () => {
    setError(null)
    if (USE_DUMMY_DATA) {
      window.localStorage.removeItem(DUMMY_SESSION_KEY)
      setUser(null)
      return
    }
    try {
      const refreshToken = getRefreshToken()
      await api('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: refreshToken ?? undefined }),
      })
    } finally {
      clearAuthTokens()
      setUser(null)
    }
  }, [])

  const register = useCallback(async (body: RegisterBody) => {
    setError(null)
    if (USE_DUMMY_DATA) {
      const role =
        body.role === 'student' ||
        body.role === 'parent' ||
        body.role === 'company'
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
    const result = await api<UserEnvelope | OtpChallenge>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
      idempotencyKey: idempotencyKey(),
    })
    if (isOtpChallenge(result)) return result
    const nextUser = unwrapUser(result)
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
      verifyOtp,
      resendOtp,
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
      verifyOtp,
      resendOtp,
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
    return <LoadingBlock label="Loading your account…" />
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: `${location.pathname}${location.search}` }}
        replace
      />
    )
  }

  if (user.role === 'admin' || user.role === 'moderator') {
    window.location.assign(APP_CONFIG.adminAppUrl)
    return <LoadingBlock label="Opening admin…" />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />
  }

  return children
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()

  // Keep public chrome while session resolves so Log in / Create account stay usable
  if (loading) {
    return (
      <PublicShell>
        <LoadingBlock label="Loading…" />
      </PublicShell>
    )
  }

  if (user) {
    if (user.role === 'admin' || user.role === 'moderator') {
      window.location.assign(APP_CONFIG.adminAppUrl)
      return (
        <PublicShell>
          <LoadingBlock label="Opening admin…" />
        </PublicShell>
      )
    }
    return <Navigate to={roleHome(user.role)} replace />
  }

  return children
}

export function isOtpLoginResult(result: LoginResult): result is OtpChallenge {
  return isOtpChallenge(result)
}
