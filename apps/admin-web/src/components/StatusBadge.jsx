const STATUS_MAP = {
  approved: { cls: 'cw-badge cw-badge-success', label: 'Approved' },
  rejected: { cls: 'cw-badge cw-badge-danger', label: 'Rejected' },
  pending: { cls: 'cw-badge cw-badge-warn', label: 'Pending Review' },
  pending_review: { cls: 'cw-badge cw-badge-warn', label: 'Pending Review' },
  under_review: { cls: 'cw-badge cw-badge-info', label: 'Under Review' },
  info_requested: { cls: 'cw-badge cw-badge-info', label: 'Info Requested' },
  'Low Risk': { cls: 'cw-badge cw-badge-success', label: 'Low Risk' },
  'Moderate Risk': { cls: 'cw-badge cw-badge-warn', label: 'Moderate Risk' },
  'High Risk': { cls: 'cw-badge cw-badge-danger', label: 'High Risk' },
}

export default function StatusBadge({ status }) {
  const meta = STATUS_MAP[status] || { cls: 'cw-badge cw-badge-neutral', label: status || 'Unknown' }
  return (
    <span className={meta.cls}>
      <span className="cw-badge-dot" aria-hidden="true" />
      {meta.label}
    </span>
  )
}
