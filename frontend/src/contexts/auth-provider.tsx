import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AuthContext } from '@/contexts/auth-context'
import {
  api,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '@/lib/api'
import { queryClient } from '@/lib/query-client'
import type { ApiResponse, AuthUser, LoginResult } from '@/types/auth'

function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY)
    if (!raw) {
      return null
    }
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

function persistSession(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
}

function clearSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser())
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY),
  )
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isActive = true
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY)

    if (!storedToken) {
      clearSession()
      setUser(null)
      setToken(null)
      setIsLoading(false)
      return () => {
        isActive = false
      }
    }

    setToken(storedToken)

    api
      .get<ApiResponse<AuthUser>>('/auth/me')
      .then((response) => {
        if (!isActive) {
          return
        }
        const currentUser = response.data.data
        setUser(currentUser)
        persistSession(storedToken, currentUser)
      })
      .catch(() => {
        if (!isActive) {
          return
        }
        clearSession()
        setUser(null)
        setToken(null)
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post<ApiResponse<LoginResult>>('/auth/login', {
      email: email.trim().toLowerCase(),
      password,
    })

    const { accessToken, user: currentUser } = response.data.data
    persistSession(accessToken, currentUser)
    setToken(accessToken)
    setUser(currentUser)
    queryClient.clear()
    return currentUser
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setUser(null)
    setToken(null)
    queryClient.clear()
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(user && token),
      login,
      logout,
    }),
    [user, token, isLoading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
