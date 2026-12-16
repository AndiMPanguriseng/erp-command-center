import axios from 'axios'
import type { ApiErrorResponse } from '@/types/auth'

export const TOKEN_STORAGE_KEY = 'karyaops.token'
export const USER_STORAGE_KEY = 'karyaops.user'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? ''
      if (!requestUrl.includes('/auth/login')) {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        localStorage.removeItem(USER_STORAGE_KEY)
        if (!window.location.pathname.startsWith('/login')) {
          window.location.assign('/login')
        }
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
