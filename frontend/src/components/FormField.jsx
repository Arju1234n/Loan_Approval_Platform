import { Search } from 'lucide-react'

export function FormField({ id, label, hint, error, action, children }) {
  return (
    <div className="cw-field">
      {(label || action) && (
        <div className="cw-row-between" style={{ gap: 8 }}>
          {label && <label htmlFor={id} className="cw-label">{label}</label>}
          {action}
        </div>
      )}
      {children}
      {error && <span className="cw-field-error" role="alert">{error}</span>}
      {!error && hint && <span className="cw-field-hint">{hint}</span>}
    </div>
  )
}

export function Input({ id, prefix, suffix, error, className = '', ...props }) {
  return (
    <div className="cw-input-wrap">
      {prefix && <span className="cw-input-prefix">{prefix}</span>}
      <input
        id={id}
        aria-invalid={error ? 'true' : undefined}
        className={[
          'cw-input',
          prefix ? 'cw-input-with-prefix' : '',
          suffix ? 'cw-input-with-suffix' : '',
          className,
        ].filter(Boolean).join(' ')}
        {...props}
      />
      {suffix}
    </div>
  )
}

export function Select({ id, error, className = '', children, ...props }) {
  return (
    <select
      id={id}
      aria-invalid={error ? 'true' : undefined}
      className={['cw-select', className].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </select>
  )
}

export function Textarea({ id, error, className = '', ...props }) {
  return (
    <textarea
      id={id}
      aria-invalid={error ? 'true' : undefined}
      className={['cw-textarea', className].filter(Boolean).join(' ')}
      {...props}
    />
  )
}

export function SearchBar({ value, onChange, placeholder = 'Search...', ariaLabel = 'Search', style }) {
  return (
    <div className="cw-input-wrap" style={style}>
      <span className="cw-input-prefix" aria-hidden="true"><Search size={15} /></span>
      <input
        type="search"
        aria-label={ariaLabel}
        className="cw-input cw-input-with-prefix"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}

export function FilterDropdown({ id, ariaLabel, value, onChange, options, style }) {
  return (
    <select
      id={id}
      aria-label={ariaLabel}
      className="cw-select"
      style={style}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  )
}
