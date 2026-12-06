import { useState } from 'react'
import toast from 'react-hot-toast'
import { Server, Cpu, ShieldCheck, UserPlus } from 'lucide-react'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'

export default function SystemSettingsPage() {
  const { data, loading, error, reload } = useAsyncData(async () => {
    const [healthRes, settingsRes, modelRes] = await Promise.all([
      api.get(ENDPOINTS.SYSTEM.HEALTH),
      api.get(ENDPOINTS.SYSTEM.SETTINGS),
      api.get(ENDPOINTS.SYSTEM.MODEL_INFO).catch(() => ({ data: { data: null } })),
    ])
    return {
      health: healthRes.data?.data,
      settings: settingsRes.data?.data?.settings,
      rolesMatrix: settingsRes.data?.data?.rolesMatrix || [],
      modelInfo: modelRes.data?.data,
    }
  }, [])

  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', password: '' })
  const [creatingAdmin, setCreatingAdmin] = useState(false)
  const [savingSettings, setSavingSettings] = useState(false)
  const [threshold, setThreshold] = useState('')
  const [banner, setBanner] = useState('')
  const [emailEnabledOverride, setEmailEnabledOverride] = useState(null)

  const effectiveThreshold = threshold !== '' ? threshold : String(data?.settings?.manualReviewThresholdAmount ?? 250000)
  const effectiveBanner = banner !== '' ? banner : (data?.settings?.maintenanceBanner ?? '')
  const effectiveEmailEnabled = emailEnabledOverride ?? (data?.settings?.emailNotificationsEnabled ?? true)

  const handleSaveSettings = async (e) => {
    e.preventDefault()
    setSavingSettings(true)
    try {
      await api.patch(ENDPOINTS.SYSTEM.SETTINGS, {
        manualReviewThresholdAmount: Number(effectiveThreshold),
        maintenanceBanner: effectiveBanner,
        emailNotificationsEnabled: effectiveEmailEnabled,
      })
      toast.success('System settings saved & audit logged')
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSavingSettings(false)
    }
  }

  const handleCreateAdmin = async (e) => {
    e.preventDefault()
    setCreatingAdmin(true)
    try {
      await api.post(ENDPOINTS.ADMIN.CREATE_ADMIN, newAdmin)
      toast.success('New administrator provisioned')
      setNewAdmin({ name: '', email: '', password: '' })
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCreatingAdmin(false)
    }
  }

  if (loading) return <TableSkeleton rows={6} />
  if (error || !data) return <ErrorState title="Could not load system settings" message={error} onRetry={reload} />

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <h1 className="cw-page-title">System Settings &amp; Service Health</h1>
          <p className="cw-page-sub">Manage notification controls, role permissions, administrator accounts, and service telemetry.</p>
        </div>
      </div>

      {/* Live Service Health Cards */}
      <div className="cw-grid-3">
        <div className="cw-kpi-card">
          <div className="cw-kpi-top">
            <span className="cw-kpi-label">API &amp; MongoDB</span>
            <span className="cw-kpi-icon cw-kpi-icon-blue"><Server size={16} /></span>
          </div>
          <p className="cw-kpi-value" style={{ fontSize: '1.2rem' }}>
            {data.health?.api?.status || 'unknown'} / {data.health?.database?.status || 'unknown'}
          </p>
          <span className="cw-kpi-meta">Express 5 + Mongoose connection</span>
        </div>
        <div className="cw-kpi-card">
          <div className="cw-kpi-top">
            <span className="cw-kpi-label">Internal ML Engine</span>
            <span className="cw-kpi-icon cw-kpi-icon-success"><Cpu size={16} /></span>
          </div>
          <p className="cw-kpi-value" style={{ fontSize: '1.2rem' }}>
            {data.health?.mlService?.status || 'unavailable'}
          </p>
          <span className="cw-kpi-meta">{data.modelInfo?.best_model || 'N/A'}</span>
        </div>
        <div className="cw-kpi-card">
          <div className="cw-kpi-top">
            <span className="cw-kpi-label">Model Calibration</span>
            <span className="cw-kpi-icon cw-kpi-icon-success"><ShieldCheck size={16} /></span>
          </div>
          <p className="cw-kpi-value" style={{ fontSize: '1.2rem' }}>
            v{data.modelInfo?.model_version || 'N/A'}
          </p>
          <span className="cw-kpi-meta">Calibrated: {data.modelInfo?.calibrated ? 'Yes' : 'No'}</span>
        </div>
      </div>

      <div className="cw-grid-2">
        <form onSubmit={handleSaveSettings} className="cw-card cw-stack" style={{ gap: 16 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Underwriting &amp; Notification Settings</h2>
          <div className="cw-field">
            <label htmlFor="sys-threshold" className="cw-label">Manual Escalation Threshold (₹)</label>
            <input
              id="sys-threshold"
              type="number"
              className="cw-input"
              value={effectiveThreshold}
              onChange={(e) => setThreshold(e.target.value)}
            />
          </div>
          <div className="cw-field">
            <label htmlFor="sys-banner" className="cw-label">Operational Banner Notice</label>
            <input
              id="sys-banner"
              className="cw-input"
              value={effectiveBanner}
              onChange={(e) => setBanner(e.target.value)}
              placeholder="Optional scheduled maintenance notice"
            />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem' }}>
            <input type="checkbox" checked={effectiveEmailEnabled} onChange={(e) => setEmailEnabledOverride(e.target.checked)} />
            Enable transactional decision email alerts
          </label>
          <div>
            <button type="submit" className="cw-btn cw-btn-primary" disabled={savingSettings}>
              {savingSettings ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>

        <form onSubmit={handleCreateAdmin} className="cw-card cw-stack" style={{ gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserPlus size={18} style={{ color: 'var(--cw-primary)' }} />
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Provision Administrator Account</h2>
          </div>
          <div className="cw-field">
            <label htmlFor="new-admin-name" className="cw-label">Full Name</label>
            <input id="new-admin-name" className="cw-input" value={newAdmin.name} onChange={(e) => setNewAdmin((p) => ({ ...p, name: e.target.value }))} required />
          </div>
          <div className="cw-field">
            <label htmlFor="new-admin-email" className="cw-label">Corporate Email</label>
            <input id="new-admin-email" type="email" className="cw-input" value={newAdmin.email} onChange={(e) => setNewAdmin((p) => ({ ...p, email: e.target.value }))} required />
          </div>
          <div className="cw-field">
            <label htmlFor="new-admin-pass" className="cw-label">Temporary Password (min 8 chars)</label>
            <input id="new-admin-pass" type="password" minLength={8} className="cw-input" value={newAdmin.password} onChange={(e) => setNewAdmin((p) => ({ ...p, password: e.target.value }))} required />
          </div>
          <div>
            <button type="submit" className="cw-btn cw-btn-secondary" disabled={creatingAdmin}>
              {creatingAdmin ? 'Creating...' : 'Create Admin Account'}
            </button>
          </div>
        </form>
      </div>

      {/* Role & Permission Matrix */}
      <section className="cw-card">
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)', marginBottom: 12 }}>Role &amp; Permission Matrix</h2>
        <div className="cw-table-wrap">
          <table className="cw-table">
            <thead>
              <tr>
                <th>Role</th>
                <th>Display Label</th>
                <th>Enforced Server Capabilities</th>
              </tr>
            </thead>
            <tbody>
              {data.rolesMatrix.map((r) => (
                <tr key={r.role}>
                  <td className="cw-mono">{r.role}</td>
                  <td style={{ fontWeight: 600 }}>{r.label}</td>
                  <td>{r.permissions.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
