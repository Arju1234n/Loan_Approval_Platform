export default function Timeline({ items = [], emptyMessage = 'No timeline activity yet.' }) {
  if (!items || items.length === 0) {
    return <p className="cw-page-sub">{emptyMessage}</p>
  }

  return (
    <div className="cw-timeline">
      {items.map((item, idx) => (
        <div key={item.id || idx} className="cw-timeline-row">
          <div className="cw-row-between" style={{ gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '0.88rem', color: 'var(--cw-heading)' }}>{item.title}</strong>
              {item.tag && <span className="cw-mono cw-field-hint">{item.tag}</span>}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {item.badge}
              {item.timestamp && <span className="cw-field-hint">{item.timestamp}</span>}
            </div>
          </div>
          {item.description && (
            <p style={{ marginTop: 4, fontSize: '0.84rem', color: 'var(--cw-slate)' }}>
              {item.description}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
