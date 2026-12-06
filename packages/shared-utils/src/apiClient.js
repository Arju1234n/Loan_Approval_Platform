import axios from 'axios'
import { normalizeApiError } from './index.js'

export function createApiClient({
  baseURL = '/api',
  tokenKey = 'cw_token',
  timeout = 65000,
  onUnauthorized,
} = {}) {
  const client = axios.create({
    baseURL,
    timeout,
    withCredentials: true,
  })

  client.interceptors.request.use((config) => {
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem(tokenKey) : null
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  client.interceptors.response.use(
    (res) => res,
    (err) => {
      if (err?.response?.status === 401 && typeof onUnauthorized === 'function') {
        onUnauthorized(err)
      }
      return Promise.reject(new Error(normalizeApiError(err)))
    },
  )

  return client
}
