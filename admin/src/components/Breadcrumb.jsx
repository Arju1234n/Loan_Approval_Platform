import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export default function Breadcrumb({ items = [], ariaLabel = 'Admin breadcrumbs' }) {
  return (
    <nav className="cw-breadcrumbs" aria-label={ariaLabel} style={{ whiteSpace: 'nowrap' }}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1
        return (
          <Fragment key={item.label}>
            {idx > 0 && <ChevronRight size={14} aria-hidden="true" />}
            {isLast || !item.to ? (
              <span className="cw-crumb-current">{item.label}</span>
            ) : (
              <Link to={item.to}>{item.label}</Link>
            )}
          </Fragment>
        )
      })}
    </nav>
  )
}
