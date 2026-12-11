import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, KeyRound, UserCheck, Mail, Phone, MapPin } from 'lucide-react'
import toast from 'react-hot-toast'
import { ENDPOINTS } from '../shared/contracts'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { Card, CardHeader } from '../components/Card'
import Button from '../components/Button'
import { FormField, Input, Textarea } from '../components/FormField'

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
          <p className="cw-page-eyebrow">Account</p>
          <h1 className="cw-page-title">Profile &amp; Settings</h1>
          <p className="cw-page-sub">Keep your contact details current for underwriting communications and verification.</p>
        </div>
      </div>

      <div className="cw-grid-2" style={{ alignItems: 'start' }}>
        <form onSubmit={handleSave} className="cw-card cw-stack" style={{ gap: 18 }}>
          <CardHeader title="Personal Contact Information" subtitle="Used on underwriting communications and verification records" />
          <FormField id="prof-name" label="Full Name">
            <Input id="prof-name" prefix={<UserCheck size={15} />} value={name} onChange={(e) => setName(e.target.value)} minLength={2} required />
          </FormField>
          <FormField id="prof-phone" label="Phone Number">
            <Input id="prof-phone" prefix={<Phone size={15} />} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
          </FormField>
          <FormField id="prof-address" label="Residential Address">
            <Textarea id="prof-address" rows={3} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, City, State, PIN" />
          </FormField>
          <div>
            <Button type="submit" loading={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>

        <Card className="cw-stack" style={{ gap: 16 }}>
          <CardHeader
            title="Account Identity"
            subtitle="Authenticated CreditWise borrower credential"
            action={<span className="cw-badge cw-badge-success"><span className="cw-badge-dot" aria-hidden="true" /> Active</span>}
          />
          <div className="cw-card-muted cw-row-center">
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--cw-navy)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: '1rem' }}>
              {user?.name?.[0]?.toUpperCase() || 'C'}
            </div>
            <div>
              <p style={{ fontWeight: 700, color: 'var(--cw-heading)' }}>{user?.name}</p>
              <p className="cw-field-hint" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Mail size={12} /> {user?.email}
              </p>
            </div>
          </div>

          <div className="cw-kv-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="cw-kv-item">
              <span className="cw-kv-label">Account Role</span>
              <span className="cw-kv-value" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.9rem' }}>
                <ShieldCheck size={15} style={{ color: 'var(--cw-primary)' }} /> Customer Applicant
              </span>
            </div>
            {user?.address && (
              <div className="cw-kv-item">
                <span className="cw-kv-label">Address on File</span>
                <span className="cw-kv-value" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.86rem', fontWeight: 500 }}>
                  <MapPin size={14} style={{ color: 'var(--cw-text-muted)', flexShrink: 0 }} /> {user.address}
                </span>
              </div>
            )}
          </div>

          <div style={{ paddingTop: 12, borderTop: '1px solid var(--cw-border-subtle)' }}>
            <Link to="/forgot-password" className="cw-btn cw-btn-secondary cw-btn-sm">
              <KeyRound size={14} /> Reset Password
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
