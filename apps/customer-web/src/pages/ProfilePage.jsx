import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, KeyRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [address, setAddress] = useState(user?.address || '')
  const [saving, setSaving] = useState(false)

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await api.patch(ENDPOINTS.CUSTOMERS.PROFILE, { name, phone, address })
      refreshProfile(data.user)
      toast.success('Profile updated')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <h1 className="cw-page-title">Profile &amp; Account Settings</h1>
          <p className="cw-page-sub">Manage your contact details and account security preferences.</p>
        </div>
      </div>

      <div className="cw-grid-2" style={{ alignItems: 'start' }}>
        <form onSubmit={handleSave} className="cw-card cw-stack" style={{ gap: 16 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Personal Contact Information</h2>
          <div className="cw-field">
            <label htmlFor="prof-name" className="cw-label">Full Name</label>
            <input id="prof-name" className="cw-input" value={name} onChange={(e) => setName(e.target.value)} minLength={2} required />
          </div>
          <div className="cw-field">
            <label htmlFor="prof-phone" className="cw-label">Phone Number</label>
            <input id="prof-phone" className="cw-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
          </div>
          <div className="cw-field">
            <label htmlFor="prof-address" className="cw-label">Residential Address</label>
            <textarea id="prof-address" rows={3} className="cw-textarea" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, City, State, PIN" />
          </div>
          <div>
            <button type="submit" className="cw-btn cw-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        <section className="cw-card cw-stack" style={{ gap: 16 }}>
          <div className="cw-row-between">
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Account Identity</h2>
            <span className="cw-badge cw-badge-success"><span className="cw-badge-dot" aria-hidden="true" /> Active</span>
          </div>
          <div className="cw-card-muted">
            <span className="cw-field-hint">Registered Email</span>
            <p style={{ fontWeight: 600, marginTop: 2 }}>{user?.email}</p>
          </div>
          <div className="cw-card-muted">
            <span className="cw-field-hint">Account Role</span>
            <p style={{ fontWeight: 600, marginTop: 2, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={15} style={{ color: 'var(--cw-primary)' }} /> Customer Applicant
            </p>
          </div>
          <div style={{ paddingTop: 12, borderTop: '1px solid var(--cw-border)' }}>
            <Link to="/forgot-password" className="cw-btn cw-btn-secondary cw-btn-sm">
              <KeyRound size={14} /> Reset Password
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
