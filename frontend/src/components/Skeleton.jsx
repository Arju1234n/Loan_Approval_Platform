export function CardSkeleton({ count = 4 }) {
  return (
    <div className="cw-grid-4" aria-busy="true" aria-label="Loading summary cards">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="cw-kpi-card">
          <div className="cw-kpi-top">
            <div className="cw-skeleton" style={{ height: 12, width: '55%' }} />
            <div className="cw-skeleton" style={{ height: 34, width: 34, borderRadius: 10 }} />
          </div>
          <div className="cw-skeleton" style={{ height: 28, width: '42%', marginTop: 4 }} />
          <div className="cw-skeleton" style={{ height: 11, width: '65%' }} />
        </div>
      ))}
    </div>
  )
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="cw-card" aria-busy="true" aria-label="Loading data">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="cw-skeleton"
          style={{
            height: 20,
            width: i % 2 === 0 ? '100%' : '88%',
            marginBottom: i === rows - 1 ? 0 : 14,
          }}
        />
      ))}
    </div>
  )
}

export function ChartSkeleton({ height = 240 }) {
  return (
    <div className="cw-card" aria-busy="true" aria-label="Loading chart">
      <div className="cw-skeleton" style={{ height: 14, width: '40%', marginBottom: 16 }} />
      <div className="cw-skeleton" style={{ height }} />
    </div>
  )
}
