/**
 * Resolve frontend API base URL cleanly across local Vite dev, Docker, and production.
 * In development, always use '/api' so Vite proxies requests to http://localhost:5000 (or Docker backend)
 * unless VITE_USE_REMOTE_API === 'true'.
 */
export function getApiBaseUrl() {
  if (import.meta.env.DEV && import.meta.env.VITE_USE_REMOTE_API !== 'true') {
    return '/api'
  }
  return import.meta.env.VITE_API_URL || '/api'
}
