export default function PageLoader() {
  return (
    <div style={{ minHeight: '50vh', display: 'grid', placeItems: 'center' }} role="status">
      <div className="ops-spinner" aria-label="Loading console view" />
    </div>
  )
}
