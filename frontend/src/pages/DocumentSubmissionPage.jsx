import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FileUp, Download, CheckCircle2, FileText, ShieldCheck } from 'lucide-react'
import { DOCUMENT_TYPES } from '../shared/types'
import { formatINR, formatDateTime } from '../shared/utils'
import { ENDPOINTS, validateDocumentFile } from '../shared/contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'
import { Card, CardHeader } from '../components/Card'
import Button from '../components/Button'
import { FormField, Select } from '../components/FormField'

export default function DocumentSubmissionPage() {
  const [searchParams] = useSearchParams()
  const initialAppId = searchParams.get('appId') || ''

  const [selectedAppId, setSelectedAppId] = useState(initialAppId)
  const [docType, setDocType] = useState('income_proof')
  const [file, setFile] = useState(null)
  const [dragOver, setDragOver] = useState(false)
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
          <p className="cw-page-eyebrow">Verification Files</p>
          <h1 className="cw-page-title">Document Submission</h1>
          <p className="cw-page-sub">Upload income proofs, bank statements, or collateral files in PDF, PNG or JPG format (up to 5 MB).</p>
        </div>
        <span className="cw-badge cw-badge-success">
          <ShieldCheck size={13} /> Private &amp; Scoped
        </span>
      </div>

      <div className="cw-split-equal" style={{ alignItems: 'start' }}>
        <form onSubmit={handleUpload} className="cw-card cw-stack" style={{ gap: 18 }}>
          <CardHeader title="Upload Verification File" subtitle="Files are type-verified before storage" />
          {uploadError && <div className="cw-alert cw-alert-danger" role="alert">{uploadError}</div>}

          <FormField id="doc-app" label="Loan Application">
            <Select id="doc-app" value={activeAppId} onChange={(e) => setSelectedAppId(e.target.value)}>
              {apps.map((a) => (
                <option key={a._id} value={a._id}>
                  #{a._id.slice(-8).toUpperCase()} — {a.loanPurpose} ({formatINR(a.loanAmount)})
                </option>
              ))}
            </Select>
          </FormField>

          <FormField id="doc-type" label="Document Category">
            <Select id="doc-type" value={docType} onChange={(e) => setDocType(e.target.value)}>
              {DOCUMENT_TYPES.map((dt) => (
                <option key={dt} value={dt}>{dt.replace(/_/g, ' ').toUpperCase()}</option>
              ))}
            </Select>
          </FormField>

          <div
            className="cw-upload-zone"
            style={dragOver ? { borderColor: 'var(--cw-primary)', background: 'var(--cw-primary-soft)' } : undefined}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragOver(false)
              setUploadError('')
              const dropped = e.dataTransfer?.files?.[0] || null
              if (dropped) setFile(dropped)
            }}
          >
            <label htmlFor="doc-file" className="cw-label">
              <FileUp size={15} style={{ color: 'var(--cw-primary)' }} /> Select Verification File
            </label>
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
            {file ? (
              <div className="cw-card-muted cw-row-between" style={{ padding: '10px 12px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--cw-heading)' }}>{file.name}</span>
                <span className="cw-mono cw-field-hint">{(file.size / 1024).toFixed(1)} KB</span>
              </div>
            ) : (
              <span className="cw-field-hint">Accepted formats: PDF, PNG, JPG (max 5 MB).</span>
            )}
          </div>

          <div>
            <Button type="submit" loading={uploading}>
              <FileUp size={16} /> {uploading ? 'Uploading...' : 'Upload Document'}
            </Button>
          </div>
        </form>

        <Card>
          <CardHeader
            title={`Documents for #${activeAppId.slice(-8).toUpperCase()}`}
            subtitle={`${activeApp?.loanPurpose || 'Loan'} · ${formatINR(activeApp?.loanAmount || 0)}`}
            action={<Link to={`/applications/${activeAppId}`} className="cw-btn cw-btn-ghost cw-btn-sm">View Application &rarr;</Link>}
          />
          {(!activeApp?.documents || activeApp.documents.length === 0) ? (
            <EmptyState
              icon={FileText}
              title="No documents uploaded yet"
              description="Attached salary slips, tax documents, or collateral files will appear here."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {activeApp.documents.map((doc) => (
                <div key={doc._id} className="cw-card-muted cw-row-between">
                  <div className="cw-row-center">
                    <CheckCircle2 size={18} style={{ color: 'var(--cw-success-solid)', flexShrink: 0 }} />
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--cw-heading)' }}>{doc.originalName}</p>
                      <p className="cw-field-hint">
                        {doc.docType} &middot; {(doc.size / 1024).toFixed(1)} KB &middot; {formatDateTime(doc.uploadedAt)}
                      </p>
                    </div>
                  </div>
                  <button type="button" className="cw-btn cw-btn-secondary cw-btn-sm" onClick={() => handleDownload(doc)}>
                    <Download size={14} /> Download
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
