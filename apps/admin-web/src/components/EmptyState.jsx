export default function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="cw-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
      {Icon && (
        <div className="cw-kpi-icon cw-kpi-icon-blue" style={{ margin: '0 auto 12px', width: 44, height: 44 }}>
          <Icon size={20} />
        </div>
      )}
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>{title}</h2>
      {description && <p className="cw-page-sub" style={{ marginTop: 6 }}>{description}</p>}
    </div>
  )
}
