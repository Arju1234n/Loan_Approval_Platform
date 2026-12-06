import api from './api'

/**
 * Fetches live ML model metadata from the backend/ML integration endpoint.
 * Returns null gracefully if the metadata endpoint is not yet configured.
 */
export async function fetchModelMetadata() {
  try {
    const { data } = await api.get('/analytics/model-info')
    return data?.data || data || null
  } catch {
    return null
  }
}
