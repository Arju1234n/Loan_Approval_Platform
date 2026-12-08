export default function Button({
  variant = 'primary',
  size = 'md',
  block = false,
  loading = false,
  disabled = false,
  className = '',
  children,
  type = 'button',
  ...props
}) {
  const sizeCls = size === 'sm' ? 'cw-btn-sm' : size === 'lg' ? 'cw-btn-lg' : ''
  const blockCls = block ? 'cw-btn-block' : ''
  const cls = ['cw-btn', `cw-btn-${variant}`, sizeCls, blockCls, className].filter(Boolean).join(' ')

  return (
    <button type={type} className={cls} disabled={disabled || loading} {...props}>
      {loading && <span className="cw-btn-spinner" aria-hidden="true" />}
      {children}
    </button>
  )
}
