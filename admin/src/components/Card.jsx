export function Card({ className = '', compact = false, interactive = false, children, ...props }) {
  const cls = [
    'cw-card',
    compact ? 'cw-card-compact' : '',
    interactive ? 'cw-card-interactive' : '',
    className,
  ].filter(Boolean).join(' ')
  return <div className={cls} {...props}>{children}</div>
}

export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="cw-card-header">
      <div>
        <h2 className="cw-card-title">{title}</h2>
        {subtitle && <p className="cw-card-sub">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatCard({ label, value, meta, icon: Icon, tone = 'blue' }) {
  const toneCls =
    tone === 'success' ? 'cw-kpi-icon-success'
      : tone === 'warn' ? 'cw-kpi-icon-warn'
      : tone === 'danger' ? 'cw-kpi-icon-danger'
      : tone === 'navy' ? 'cw-kpi-icon-navy'
      : 'cw-kpi-icon-blue'

  return (
    <div className="cw-kpi-card">
      <div className="cw-kpi-top">
        <span className="cw-kpi-label">{label}</span>
        {Icon && (
          <span className={`cw-kpi-icon ${toneCls}`} aria-hidden="true">
            <Icon size={17} />
          </span>
        )}
      </div>
      <p className="cw-kpi-value">{value}</p>
      {meta && <span className="cw-kpi-meta">{meta}</span>}
    </div>
  )
}
