const BADGE_MAP = {
  approved: { cls: 'cw-badge cw-badge-success', label: 'Approved' },
  rejected: { cls: 'cw-badge cw-badge-danger', label: 'Declined' },
  pending: { cls: 'cw-badge cw-badge-warn', label: 'Pending Review' },
  pending_review: { cls: 'cw-badge cw-badge-warn', label: 'Pending Review' },
  under_review: { cls: 'cw-badge cw-badge-info', label: 'Under Review' },
  info_requested: { cls: 'cw-badge cw-badge-info', label: 'Info Requested' },
}

export default function StatusBadge({ status }) {
  const meta = BADGE_MAP[status] || { cls: 'cw-badge cw-badge-neutral', label: status || 'Pending Review' }
  return (
    <span className={meta.cls}>
      <span className="cw-badge-dot" aria-hidden="true" />
      {meta.label}
    </span>
  )
}
