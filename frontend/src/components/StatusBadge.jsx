const STATUS_META = {
  approved:       { label: 'Approved',       cls: 'badge badge-green' },
  rejected:       { label: 'Rejected',       cls: 'badge badge-red' },
  under_review:   { label: 'Under Review',   cls: 'badge badge-yellow' },
  pending_review: { label: 'Pending Review', cls: 'badge badge-yellow' },
  info_requested: { label: 'Info Requested', cls: 'badge badge-blue' },
  pending:        { label: 'Pending',        cls: 'badge badge-gray' },
}

export default function StatusBadge({ status }) {
  const key = status || 'pending'
  const meta = STATUS_META[key] || { label: key.replace(/_/g, ' '), cls: 'badge badge-gray' }
  return <span className={meta.cls}>{meta.label}</span>
}
