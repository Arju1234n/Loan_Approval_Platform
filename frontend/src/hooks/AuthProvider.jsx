import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'
import { AuthContext } from './authContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('cw_token'))
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('cw_token')))

  useEffect(() => {
    if (!token) return
    let active = true
    api.get('/auth/me')
      .then(({ data }) => {
        if (active) setUser(data.user)
      })
      .catch(() => {
        if (active) {
          localStorage.removeItem('cw_token')
          setToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [token])

  const login = useCallback(async (email, password, options = {}) => {
    const endpoint = options.adminPortal ? '/auth/admin/login' : '/auth/login'
    const { data } = await api.post(endpoint, { email, password }).catch(async (err) => {
      // Fallback to /auth/login if dedicated admin login endpoint is not yet active
      if (options.adminPortal && err.message?.includes('Route not found')) {
        return api.post('/auth/login', { email, password })
      }
      throw err
    })
    localStorage.setItem('cw_token', data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password })
    localStorage.setItem('cw_token', data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(async () => {
    await api.post('/auth/logout').catch(() => {})
    localStorage.removeItem('cw_token')
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
