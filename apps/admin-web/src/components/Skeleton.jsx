export function CardSkeleton({ count = 4 }) {
  return (
    <div className="cw-grid-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="cw-card">
          <div className="cw-skeleton" style={{ height: 12, width: '48%' }} />
          <div className="cw-skeleton" style={{ height: 26, width: '36%', marginTop: 12 }} />
        </div>
      ))}
    </div>
  )
}

export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="cw-card">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="cw-skeleton" style={{ height: 18, marginBottom: i === rows - 1 ? 0 : 12 }} />
      ))}
    </div>
  )
}
