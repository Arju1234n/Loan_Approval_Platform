export default function PageLoader() {
  return (
    <div className="cw-page" style={{ minHeight: '50vh', display: 'grid', placeItems: 'center' }} role="status" aria-live="polite">
      <div className="cw-spinner" aria-label="Loading content" />
    </div>
  )
}
