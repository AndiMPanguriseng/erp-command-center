import axios, { type InternalAxiosRequestConfig } from 'axios'
import type { ApiErrorResponse, ApiResponse, LoginResult } from '@/types/auth'

export const TOKEN_STORAGE_KEY = 'karyaops.token'
export const USER_STORAGE_KEY = 'karyaops.user'
export const SESSION_REFRESHED_EVENT = 'karyaops:session-refreshed'

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

let refreshPromise: Promise<LoginResult> | null = null

async function refreshAccessToken(): Promise<LoginResult> {
  if (!refreshPromise) {
    refreshPromise = api
      .post<ApiResponse<LoginResult>>('/auth/refresh')
      .then((res) => {
        const result = res.data.data
        localStorage.setItem(TOKEN_STORAGE_KEY, result.accessToken)
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(result.user))
        window.dispatchEvent(
          new CustomEvent<LoginResult>(SESSION_REFRESHED_EVENT, {
            detail: result,
          }),
        )
        return result
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

function clearStoredSessionAndRedirect() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
  if (!window.location.pathname.startsWith('/login')) {
    window.location.assign('/login')
  }
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const originalRequest = error.config as RetryableRequestConfig | undefined
      const requestUrl = originalRequest?.url ?? ''
      const isAuthEndpoint =
        requestUrl.includes('/auth/login') ||
        requestUrl.includes('/auth/refresh') ||
        requestUrl.includes('/auth/logout')

      if (originalRequest && !isAuthEndpoint && !originalRequest._retry) {
        originalRequest._retry = true
        try {
          const { accessToken } = await refreshAccessToken()
          originalRequest.headers.Authorization = `Bearer ${accessToken}`
          return await api(originalRequest)
        } catch {
          clearStoredSessionAndRedirect()
          return Promise.reject(error)
        }
      }

      if (!requestUrl.includes('/auth/login') && !requestUrl.includes('/auth/logout')) {
        clearStoredSessionAndRedirect()
      }
    }
    return Promise.reject(error)
  },
)

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Terjadi kesalahan. Silakan coba lagi.',
): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const message = error.response?.data?.message
    if (Array.isArray(message) && message.length > 0) {
      return message.join(', ')
    }
    if (typeof message === 'string' && message.trim().length > 0) {
      return message
    }
    if (error.code === 'ERR_NETWORK') {
      return 'Tidak dapat terhubung ke server. Periksa koneksi dan alamat API.'
    }
  }
  return fallback
}
