import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FileUp, Download, CheckCircle2 } from 'lucide-react'
import { DOCUMENT_TYPES } from '@creditwise/shared-types'
import { formatINR, formatDateTime } from '@creditwise/shared-utils'
import { ENDPOINTS, validateDocumentFile } from '@creditwise/api-contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'

export default function DocumentSubmissionPage() {
  const [searchParams] = useSearchParams()
  const initialAppId = searchParams.get('appId') || ''

  const [selectedAppId, setSelectedAppId] = useState(initialAppId)
  const [docType, setDocType] = useState('income_proof')
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const { data: apps, loading, error, reload } = useAsyncData(async () => {
    const res = await api.get(ENDPOINTS.APPLICATIONS.LIST_MINE)
    return res.data?.data || []
  }, [])

  const activeAppId = selectedAppId || apps?.[0]?._id || ''
  const activeApp = (apps || []).find((a) => a._id === activeAppId)

  const handleUpload = async (e) => {
    e.preventDefault()
    setUploadError('')
    if (!activeAppId) {
      setUploadError('Please select an application first.')
      return
    }
    if (!file) {
      setUploadError('Choose a PDF, PNG, or JPG file to upload.')
      return
    }
    const validationErr = validateDocumentFile(file)
    if (validationErr) {
      setUploadError(validationErr)
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('docType', docType)
      formData.append('file', file)
      await api.post(ENDPOINTS.APPLICATIONS.DOCUMENTS.replace(':id', activeAppId), formData)
      toast.success('Document uploaded securely')
      setFile(null)
      e.target.reset()
      reload()
    } catch (err) {
      setUploadError(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleDownload = async (doc) => {
    try {
      const res = await api.get(`${ENDPOINTS.APPLICATIONS.DOCUMENTS.replace(':id', activeAppId)}/${doc._id}`, {
        responseType: 'blob',
      })
      const url = URL.createObjectURL(res.data)
      const a = document.createElement('a')
      a.href = url
      a.download = doc.originalName
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (loading) return <TableSkeleton rows={4} />
  if (error) return <ErrorState title="Unable to load applications" message={error} onRetry={reload} />

  if (!apps || apps.length === 0) {
    return (
      <EmptyState
        icon={FileUp}
        title="No active applications for document upload"
        description="Submit a loan application first, then attach income, identity, or collateral proofs."
        actionLabel="Start Application"
        actionTo="/apply"
      />
    )
  }

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <h1 className="cw-page-title">Document Submission</h1>
          <p className="cw-page-sub">Attach signature-verified verification files (PDF, PNG, JPG up to 5 MB).</p>
        </div>
      </div>

      <form onSubmit={handleUpload} className="cw-card cw-stack" style={{ gap: 18 }}>
        {uploadError && <div className="cw-alert cw-alert-danger" role="alert">{uploadError}</div>}

        <div className="cw-grid-2">
          <div className="cw-field">
            <label htmlFor="doc-app" className="cw-label">Loan Application</label>
            <select id="doc-app" className="cw-select" value={activeAppId} onChange={(e) => setSelectedAppId(e.target.value)}>
              {apps.map((a) => (
                <option key={a._id} value={a._id}>
                  #{a._id.slice(-8).toUpperCase()} — {a.loanPurpose} ({formatINR(a.loanAmount)})
                </option>
              ))}
            </select>
          </div>
          <div className="cw-field">
            <label htmlFor="doc-type" className="cw-label">Document Category</label>
            <select id="doc-type" className="cw-select" value={docType} onChange={(e) => setDocType(e.target.value)}>
              {DOCUMENT_TYPES.map((dt) => (
                <option key={dt} value={dt}>{dt.replace(/_/g, ' ').toUpperCase()}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="cw-upload-zone">
          <label htmlFor="doc-file" className="cw-label">Select Verification File</label>
          <input
            id="doc-file"
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
            className="cw-input"
            onChange={(e) => {
              setUploadError('')
              setFile(e.target.files?.[0] || null)
            }}
          />
          <span className="cw-field-hint">Accepted formats: PDF, PNG, JPG (max 5 MB). Stored privately for owner and assigned underwriters only.</span>
        </div>

        <div>
          <button type="submit" className="cw-btn cw-btn-primary" disabled={uploading}>
            <FileUp size={16} /> {uploading ? 'Uploading...' : 'Upload Document'}
          </button>
        </div>
      </form>

      <section className="cw-card">
        <div className="cw-row-between" style={{ marginBottom: 14 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>
            Documents for #{activeAppId.slice(-8).toUpperCase()}
          </h2>
          <Link to={`/applications/${activeAppId}`} className="cw-btn cw-btn-ghost cw-btn-sm">View Application &rarr;</Link>
        </div>
        {(!activeApp?.documents || activeApp.documents.length === 0) ? (
          <p className="cw-page-sub">No documents uploaded for this application yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {activeApp.documents.map((doc) => (
              <div key={doc._id} className="cw-card-muted cw-row-between">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <CheckCircle2 size={18} style={{ color: 'var(--cw-success-solid)' }} />
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>{doc.originalName}</p>
                    <p className="cw-field-hint">{doc.docType} &middot; {(doc.size / 1024).toFixed(1)} KB &middot; Uploaded {formatDateTime(doc.uploadedAt)}</p>
                  </div>
                </div>
                <button type="button" className="cw-btn cw-btn-secondary cw-btn-sm" onClick={() => handleDownload(doc)}>
                  <Download size={14} /> Download
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
