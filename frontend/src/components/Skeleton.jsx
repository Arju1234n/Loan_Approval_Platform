export function SkeletonBox({ width = '100%', height = 16, radius = 8, style = {} }) {
  return (
    <div
      className="cw-skeleton"
      style={{ width, height, borderRadius: radius, ...style }}
      aria-hidden="true"
    />
  )
}

export function SkeletonCards({ count = 4 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(count, 4)}, minmax(0, 1fr))`, gap: 14 }}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="cw-skeleton-card">
          <SkeletonBox width={36} height={36} radius={10} />
          <SkeletonBox width="45%" height={24} />
          <SkeletonBox width="70%" height={12} />
        </div>
      ))}
    </div>
  )
}

export function SkeletonTable({ rows = 5, cols = 5 }) {
  return (
    <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 12 }}>
          {Array.from({ length: cols }).map((__, c) => (
            <SkeletonBox key={c} height={14} width={c === 0 ? '80%' : '65%'} />
          ))}
        </div>
      ))}
    </div>
  )
}
