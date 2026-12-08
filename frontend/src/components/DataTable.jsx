import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Pagination({ page, totalPages, totalItems, onPageChange }) {
  return (
    <div className="cw-pagination">
      <span className="cw-page-sub" style={{ marginTop: 0 }}>
        Page <strong>{page}</strong> of <strong>{Math.max(1, totalPages)}</strong>
        {typeof totalItems === 'number' ? ` · ${totalItems} total records` : ''}
      </span>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          className="cw-btn cw-btn-secondary cw-btn-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={14} /> Prev
        </button>
        <button
          type="button"
          className="cw-btn cw-btn-secondary cw-btn-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}

export function DataTable({ columns, rows, rowKey = '_id', emptyMessage = 'No records available.' }) {
  if (!rows || rows.length === 0) {
    return (
      <div className="cw-card" style={{ textAlign: 'center', color: 'var(--cw-text-muted)' }}>
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="cw-table-wrap">
      <table className="cw-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={row[rowKey] || idx}>
              {columns.map((col) => (
                <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
