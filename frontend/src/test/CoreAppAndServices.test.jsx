import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import AppShell from '../layouts/AppShell'
import { AuthProvider } from '../hooks/AuthProvider'
import { useAuth } from '../hooks/useAuth'
import { AuthContext } from '../hooks/authContext'
import api from '../services/api'
import { getApiBaseUrl } from '../utils/env'

function AuthProbe() {
  const { user, loading, login, register, logout } = useAuth()
  if (loading) return <div>Auth Loading</div>
  return (
    <div>
      <span data-testid="auth-user">{user ? `${user.name}:${user.role}` : 'guest'}</span>
      <button type="button" onClick={() => login('a@b.com', 'pass123')}>Do Login</button>
      <button type="button" onClick={() => login('admin@b.com', 'pass123', { adminPortal: true })}>Do Admin Login</button>
      <button type="button" onClick={() => register('New User', 'n@b.com', 'pass123')}>Do Register</button>
      <button type="button" onClick={() => logout()}>Do Logout</button>
    </div>
  )
}

describe('Core App Routing, AppShell, AuthProvider, API & Wakeup', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  test('App renders lazy routes for Landing, NotFound, and Protected Dashboard', async () => {
    render(
      <AuthContext.Provider value={{ user: null, loading: false }}>
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      </AuthContext.Provider>
    )
    await waitFor(() => expect(screen.getByText(/Transparent Credit Risk Assessment/i)).toBeInTheDocument())
    cleanup()

    render(
      <AuthContext.Provider value={{ user: null, loading: false }}>
        <MemoryRouter initialEntries={['/missing-route']}>
          <App />
        </MemoryRouter>
      </AuthContext.Provider>
    )
    await waitFor(() => expect(screen.getByText('Page not found')).toBeInTheDocument())
  })

  test('AppShell renders separate User vs Admin navigation links and handles Sign Out', async () => {
    const logoutMock = vi.fn().mockResolvedValue(undefined)
    render(
      <AuthContext.Provider value={{ user: { name: 'Admin User', role: 'admin' }, loading: false, logout: logoutMock }}>
        <MemoryRouter initialEntries={['/admin']}>
          <AppShell />
        </MemoryRouter>
      </AuthContext.Provider>
    )

    expect(screen.getByText('Admin Panel')).toBeInTheDocument()
    expect(screen.getByText('Analytics')).toBeInTheDocument()
    expect(screen.queryByText('Apply Loan')).not.toBeInTheDocument()
    expect(screen.queryByText('My History')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Sign Out/i }))
    await waitFor(() => expect(logoutMock).toHaveBeenCalledTimes(1))
    cleanup()

    render(
      <AuthContext.Provider value={{ user: { name: 'Standard User', role: 'user' }, loading: false, logout: logoutMock }}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <AppShell />
        </MemoryRouter>
      </AuthContext.Provider>
    )
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Apply Loan')).toBeInTheDocument()
    expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument()
  })

  test('AuthProvider loads /auth/me on stored token, clears invalid token, and handles login/register/logout', async () => {
    localStorage.setItem('cw_token', 'valid-token')
    const getSpy = vi.spyOn(api, 'get').mockResolvedValue({
      data: { user: { name: 'Stored User', role: 'user' } },
    })
    const postSpy = vi.spyOn(api, 'post').mockImplementation((url) => {
      if (url === '/auth/admin/login') {
        return Promise.reject(new Error('Route not found'))
      }
      if (url === '/auth/login') {
        return Promise.resolve({ data: { token: 't2', user: { name: 'Logged User', role: 'user' } } })
      }
      if (url === '/auth/register') {
        return Promise.resolve({ data: { token: 't3', user: { name: 'Registered User', role: 'user' } } })
      }
      if (url === '/auth/logout') {
        return Promise.resolve({ data: { success: true } })
      }
      return Promise.reject(new Error('Unexpected call'))
    })

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    )

    await waitFor(() => expect(screen.getByTestId('auth-user')).toHaveTextContent('Stored User:user'))
    expect(getSpy).toHaveBeenCalledWith('/auth/me')

    fireEvent.click(screen.getByText('Do Login'))
    await waitFor(() => expect(screen.getByTestId('auth-user')).toHaveTextContent('Logged User:user'))
    expect(localStorage.getItem('cw_token')).toBe('t2')

    fireEvent.click(screen.getByText('Do Admin Login'))
    await waitFor(() => expect(postSpy).toHaveBeenCalledWith('/auth/admin/login', expect.any(Object)))

    fireEvent.click(screen.getByText('Do Register'))
    await waitFor(() => expect(screen.getByTestId('auth-user')).toHaveTextContent('Registered User:user'))

    fireEvent.click(screen.getByText('Do Logout'))
    await waitFor(() => expect(screen.getByTestId('auth-user')).toHaveTextContent('guest'))
    expect(localStorage.getItem('cw_token')).toBeNull()
    cleanup()

    // Invalid token clears localStorage cleanly
    localStorage.setItem('cw_token', 'expired-token')
    vi.spyOn(api, 'get').mockRejectedValueOnce(new Error('Unauthorized'))
    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    )
    await waitFor(() => expect(screen.getByTestId('auth-user')).toHaveTextContent('guest'))
    expect(localStorage.getItem('cw_token')).toBeNull()
  })

  test('api.js request and response interceptors normalize errors and attach JWT', async () => {
    expect(getApiBaseUrl()).toBe('/api')
    localStorage.setItem('cw_token', 'jwt-123')

    const reqHandler = api.interceptors.request.handlers[0].fulfilled
    const config = reqHandler({ headers: {} })
    expect(config.headers.Authorization).toBe('Bearer jwt-123')

    const resFulfilled = api.interceptors.response.handlers[0].fulfilled
    const resRejected = api.interceptors.response.handlers[0].rejected
    expect(resFulfilled({ data: 'ok' })).toEqual({ data: 'ok' })

    await expect(resRejected({ code: 'ECONNABORTED' })).rejects.toThrow(/taking too long/i)
    await expect(resRejected({ message: 'Network Error' })).rejects.toThrow(/Cannot reach the server/i)
    await expect(resRejected({ response: { data: { message: 'Validation failed.' } } })).rejects.toThrow('Validation failed.')
  })

  test('wakeupBackend caches singleton promise and handles fetch outcomes', async () => {
    vi.resetModules()
    globalThis.fetch = vi.fn().mockResolvedValueOnce({ ok: true })
    const { wakeupBackend, isBackendWarm } = await import('../services/wakeup')

    expect(isBackendWarm()).toBeNull()
    const ok = await wakeupBackend()
    expect(ok).toBe(true)
    expect(isBackendWarm()).not.toBeNull()
    // Second call returns cached singleton without calling fetch again
    await wakeupBackend()
    expect(globalThis.fetch).toHaveBeenCalledTimes(1)

    vi.resetModules()
    globalThis.fetch = vi.fn().mockRejectedValueOnce(new Error('offline'))
    const fresh = await import('../services/wakeup')
    expect(await fresh.wakeupBackend()).toBe(false)
  })
})
