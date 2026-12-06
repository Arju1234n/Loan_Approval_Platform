export function CardSkeleton({ count = 4 }) {
  return (
    <div className="cw-grid-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="cw-card">
          <div className="cw-skeleton" style={{ height: 12, width: '50%' }} />
          <div className="cw-skeleton" style={{ height: 28, width: '40%', marginTop: 12 }} />
        </div>
      ))}
    </div>
  )
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="cw-card">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="cw-skeleton" style={{ height: 18, marginBottom: i === rows - 1 ? 0 : 14 }} />
      ))}
    </div>
  )
}
