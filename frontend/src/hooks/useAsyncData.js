import { useState, useEffect, useCallback } from 'react'

/**
 * Reusable async data-fetching hook with initial skeleton loading,
 * background refresh state, error capture, and retry/reload support.
 */
export function useAsyncData(fetcher, initialData = null) {
  const [data, setData] = useState(initialData)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let active = true
    Promise.resolve()
      .then(() => fetcher())
      .then((result) => {
        if (active) {
          setData(result)
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(err?.message || 'Unable to load data.')
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
          setRefreshing(false)
        }
      })

    return () => {
      active = false
    }
  }, [fetcher, tick])

  const reload = useCallback((silent = false) => {
    if (silent) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }
    setTick((n) => n + 1)
  }, [])

  return { data, setData, loading, refreshing, error, reload }
}
