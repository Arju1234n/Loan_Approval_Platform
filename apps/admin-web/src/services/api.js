import { createApiClient } from '@creditwise/shared-utils/api'

export const ADMIN_TOKEN_KEY = 'cw_admin_token'

export function resolveAdminApiBase() {
  if (import.meta.env.DEV && import.meta.env.VITE_USE_REMOTE_API !== 'true') {
    return ''
  }
  return (import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '')
}

const api = createApiClient({
  baseURL: resolveAdminApiBase(),
  tokenKey: ADMIN_TOKEN_KEY,
})

export default api
