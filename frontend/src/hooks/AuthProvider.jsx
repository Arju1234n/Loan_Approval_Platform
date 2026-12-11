import { useState, useEffect, useCallback } from 'react'
import { ENDPOINTS } from '../shared/contracts'
import api, { CUSTOMER_TOKEN_KEY } from '../services/api'
import { AuthContext } from './authContext'

function readStoredToken() {
  return localStorage.getItem(CUSTOMER_TOKEN_KEY) || sessionStorage.getItem(CUSTOMER_TOKEN_KEY)
}

function clearStoredTokens() {
  localStorage.removeItem(CUSTOMER_TOKEN_KEY)
  sessionStorage.removeItem(CUSTOMER_TOKEN_KEY)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(readStoredToken)
  const [loading, setLoading] = useState(() => Boolean(readStoredToken()))

  useEffect(() => {
    if (!token) return
    let active = true
    api.get(ENDPOINTS.AUTH.ME)
      .then(({ data }) => {
        if (!active) return
        if (data.user?.role === 'admin') {
          clearStoredTokens()
          setToken(null)
          setUser(null)
          return
        }
        setUser(data.user)
      })
      .catch(() => {
        if (!active) return
        clearStoredTokens()
        setToken(null)
        setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [token])

  const login = useCallback(async (email, password, { remember = true } = {}) => {
    const { data } = await api.post(ENDPOINTS.AUTH.LOGIN, { email, password })
    if (data.user?.role !== 'user') {
      throw new Error('This portal is exclusively for customer accounts.')
    }
    clearStoredTokens()
    if (remember) {
      localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token)
    } else {
      sessionStorage.setItem(CUSTOMER_TOKEN_KEY, data.token)
    }
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (name, email, password, phone = '') => {
    const { data } = await api.post(ENDPOINTS.AUTH.REGISTER, { name, email, password })
    clearStoredTokens()
    localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token)
    let createdUser = data.user
    const trimmedPhone = String(phone || '').trim()
    if (trimmedPhone) {
      const profileRes = await api.patch(ENDPOINTS.CUSTOMERS.PROFILE, { name, phone: trimmedPhone }).catch(() => null)
      if (profileRes?.data?.user) {
        createdUser = profileRes.data.user
      } else {
        createdUser = { ...createdUser, phone: trimmedPhone }
      }
    }
    setToken(data.token)
    setUser(createdUser)
    return createdUser
  }, [])

  const logout = useCallback(async () => {
    await api.post(ENDPOINTS.AUTH.LOGOUT).catch(() => {})
    clearStoredTokens()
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
