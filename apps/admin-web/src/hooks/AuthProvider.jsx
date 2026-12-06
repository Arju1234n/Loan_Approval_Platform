import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api, { ADMIN_TOKEN_KEY } from '../services/api'
import { AuthContext } from './authContext'

function getTokenExpiryMs(jwtToken) {
  try {
    const payload = JSON.parse(atob(jwtToken.split('.')[1]))
    return payload?.exp ? payload.exp * 1000 : null
  } catch {
    return null
  }
}

function readInitialToken() {
  const saved = localStorage.getItem(ADMIN_TOKEN_KEY)
  if (!saved) return null
  const expMs = getTokenExpiryMs(saved)
  if (expMs && expMs <= Date.now()) {
    localStorage.removeItem(ADMIN_TOKEN_KEY)
    return null
  }
  return saved
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(readInitialToken)
  const [loading, setLoading] = useState(() => Boolean(readInitialToken()))

  const clearSession = useCallback(() => {
    localStorage.removeItem(ADMIN_TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    if (!token) return
    let active = true
    const expMs = getTokenExpiryMs(token)

    let expiryTimer
    if (expMs) {
      expiryTimer = setTimeout(() => {
        clearSession()
        toast.error('Admin session expired. Please sign in again.')
      }, Math.max(expMs - Date.now(), 0))
    }

    api.get(ENDPOINTS.AUTH.ME)
      .then(({ data }) => {
        if (!active) return
        if (data.user?.role !== 'admin') {
          clearSession()
          return
        }
        setUser(data.user)
      })
      .catch(() => {
        if (active) clearSession()
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      if (expiryTimer) clearTimeout(expiryTimer)
    }
  }, [token, clearSession])

  const login = useCallback(async (email, password) => {
    const { data } = await api.post(ENDPOINTS.AUTH.ADMIN_LOGIN, { email, password })
    if (data.user?.role !== 'admin') {
      throw new Error('Administrator authorization required.')
    }
    localStorage.setItem(ADMIN_TOKEN_KEY, data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(async () => {
    await api.post(ENDPOINTS.AUTH.LOGOUT).catch(() => {})
    clearSession()
  }, [clearSession])

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
