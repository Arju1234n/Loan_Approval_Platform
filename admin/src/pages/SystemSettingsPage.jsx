import { useState } from 'react'
import toast from 'react-hot-toast'
import { Server, Cpu, ShieldCheck, UserPlus } from 'lucide-react'
import { ENDPOINTS } from '../shared/contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'
import { Card, CardHeader, StatCard } from '../components/Card'
import Button from '../components/Button'
import { FormField, Input } from '../components/FormField'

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

  const apiHealthy = data.health?.api?.status === 'healthy'
  const mlHealthy = data.health?.mlService?.status === 'healthy'

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <p className="cw-page-eyebrow">Platform Administration</p>
          <h1 className="cw-page-title">System Settings &amp; Service Health</h1>
          <p className="cw-page-sub">Manage notification controls, role permissions, administrator accounts, and service telemetry.</p>
        </div>
      </div>

      {/* Live Service Health Cards */}
      <div className="cw-grid-3">
        <StatCard
          label="API & MongoDB"
          value={`${data.health?.api?.status || 'unknown'} / ${data.health?.database?.status || 'unknown'}`}
          meta="Express 5 + Mongoose connection"
          icon={Server}
          tone={apiHealthy ? 'blue' : 'danger'}
        />
        <StatCard
          label="Internal ML Engine"
          value={data.health?.mlService?.status || 'unavailable'}
          meta={data.modelInfo?.best_model || 'N/A'}
          icon={Cpu}
          tone={mlHealthy ? 'success' : 'warn'}
        />
        <StatCard
          label="Model Calibration"
          value={`v${data.modelInfo?.model_version || 'N/A'}`}
          meta={`Calibrated: ${data.modelInfo?.calibrated ? 'Yes' : 'No'}`}
          icon={ShieldCheck}
          tone="navy"
        />
      </div>

      <div className="cw-grid-2">
        <form onSubmit={handleSaveSettings} className="cw-card cw-stack" style={{ gap: 18 }}>
          <CardHeader title="Underwriting & Notification Settings" subtitle="Global operational rules and borrower communication" />
          <FormField id="sys-threshold" label="Manual Escalation Threshold (₹)">
            <Input
              id="sys-threshold"
              type="number"
              value={effectiveThreshold}
              onChange={(e) => setThreshold(e.target.value)}
            />
          </FormField>
          <FormField id="sys-banner" label="Operational Banner Notice">
            <Input
              id="sys-banner"
              value={effectiveBanner}
              onChange={(e) => setBanner(e.target.value)}
              placeholder="Optional scheduled maintenance notice"
            />
          </FormField>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.86rem', color: 'var(--cw-heading)', fontWeight: 500 }}>
            <input type="checkbox" checked={effectiveEmailEnabled} onChange={(e) => setEmailEnabledOverride(e.target.checked)} />
            Enable transactional decision email alerts
          </label>
          <div>
            <Button type="submit" loading={savingSettings}>
              {savingSettings ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </form>

        <form onSubmit={handleCreateAdmin} className="cw-card cw-stack" style={{ gap: 18 }}>
          <CardHeader
            title="Provision Administrator Account"
            subtitle="Grant strictly audited underwriting console access"
            action={<UserPlus size={18} style={{ color: 'var(--cw-primary)' }} />}
          />
          <FormField id="new-admin-name" label="Full Name">
            <Input id="new-admin-name" value={newAdmin.name} onChange={(e) => setNewAdmin((p) => ({ ...p, name: e.target.value }))} required />
          </FormField>
          <FormField id="new-admin-email" label="Corporate Email">
            <Input id="new-admin-email" type="email" value={newAdmin.email} onChange={(e) => setNewAdmin((p) => ({ ...p, email: e.target.value }))} required />
          </FormField>
          <FormField id="new-admin-pass" label="Temporary Password (min 8 chars)">
            <Input id="new-admin-pass" type="password" minLength={8} value={newAdmin.password} onChange={(e) => setNewAdmin((p) => ({ ...p, password: e.target.value }))} required />
          </FormField>
          <div>
            <Button type="submit" variant="secondary" loading={creatingAdmin}>
              {creatingAdmin ? 'Creating...' : 'Create Admin Account'}
            </Button>
          </div>
        </form>
      </div>

      {/* Role & Permission Matrix */}
      <Card>
        <CardHeader title="Role & Permission Matrix" subtitle="Server-enforced RBAC policy summary" />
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
                  <td style={{ fontWeight: 600, color: 'var(--cw-heading)' }}>{r.label}</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {r.permissions.map((perm) => (
                        <span key={perm} className="cw-badge cw-badge-neutral cw-mono">{perm}</span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
