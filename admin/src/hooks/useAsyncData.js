import { useState, useEffect, useCallback, useRef } from 'react'

export function useAsyncData(fetcher, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)
  const fetcherRef = useRef(fetcher)

  useEffect(() => {
    fetcherRef.current = fetcher
  })

  const depsKey = JSON.stringify(deps)

  useEffect(() => {
    let active = true
    void depsKey
    Promise.resolve()
      .then(() => {
        if (active) setError('')
        return fetcherRef.current()
      })
      .then((result) => {
        if (active) setData(result)
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Failed to load operational data.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [depsKey, tick])

  const reload = useCallback(() => {
    setLoading(true)
    setTick((n) => n + 1)
  }, [])

  return { data, loading, error, reload }
}
