import { createApiClient } from '../shared/apiClient'

export function resolveCustomerApiBase() {
  if (import.meta.env.DEV && import.meta.env.VITE_USE_REMOTE_API !== 'true') {
    return ''
  }
  return (import.meta.env.VITE_API_URL || '')
    .trim()
    .replace(/\/api(?:\/v1)?\/?$/i, '')
    .replace(/\/+$/, '')
}

export const CUSTOMER_TOKEN_KEY = 'cw_customer_token'

const api = createApiClient({
  baseURL: resolveCustomerApiBase(),
  tokenKey: CUSTOMER_TOKEN_KEY,
})

export default api
