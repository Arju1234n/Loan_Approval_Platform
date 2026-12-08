export default function Logo({ subtitle, dark = false, markColor = 'navy' }) {
  const titleColor = dark ? '#FFFFFF' : 'var(--cw-heading)'
  const subColor = dark ? '#98A2B3' : 'var(--cw-text-muted)'
  const markBg = markColor === 'blue' ? 'var(--cw-primary)' : 'var(--cw-navy)'

  return (
    <span className="cw-brand" style={{ padding: 0 }}>
      <span
        className="cw-brand-mark"
        style={{
          background: markBg,
          color: '#FFFFFF',
          boxShadow: '0 2px 6px rgba(16, 24, 40, 0.14)',
        }}
        aria-hidden="true"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2.5L4 6V11.5C4 16.55 7.41 21.15 12 22.5C16.59 21.15 20 16.55 20 11.5V6L12 2.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9 12.2L11.2 14.4L15.5 9.8"
            stroke="#12B76A"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>
        <span className="cw-brand-name" style={{ color: titleColor }}>CreditWise</span>
        {subtitle && <span className="cw-brand-sub" style={{ color: subColor }}>{subtitle}</span>}
      </span>
    </span>
  )
}
