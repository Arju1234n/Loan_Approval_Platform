import { useState, useEffect, useCallback } from 'react'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api, { CUSTOMER_TOKEN_KEY } from '../services/api'
import { AuthContext } from './authContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem(CUSTOMER_TOKEN_KEY))
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(CUSTOMER_TOKEN_KEY)))

  useEffect(() => {
    if (!token) return
    let active = true
    api.get(ENDPOINTS.AUTH.ME)
      .then(({ data }) => {
        if (!active) return
        if (data.user?.role === 'admin') {
          localStorage.removeItem(CUSTOMER_TOKEN_KEY)
          setToken(null)
          setUser(null)
          return
        }
        setUser(data.user)
      })
      .catch(() => {
        if (!active) return
        localStorage.removeItem(CUSTOMER_TOKEN_KEY)
        setToken(null)
        setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [token])

  const login = useCallback(async (email, password) => {
    const { data } = await api.post(ENDPOINTS.AUTH.LOGIN, { email, password })
    if (data.user?.role !== 'user') {
      throw new Error('This portal is exclusively for customer accounts.')
    }
    localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (name, email, password) => {
    const { data } = await api.post(ENDPOINTS.AUTH.REGISTER, { name, email, password })
    localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(async () => {
    await api.post(ENDPOINTS.AUTH.LOGOUT).catch(() => {})
    localStorage.removeItem(CUSTOMER_TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const refreshProfile = useCallback((updatedUser) => {
    setUser(updatedUser)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}
