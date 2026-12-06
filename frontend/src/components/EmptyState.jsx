import { Inbox } from 'lucide-react'

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'No records match your current view.',
  action = null,
}) {
  return (
    <div className="cw-state-box" role="status">
      <div className="cw-state-icon">
        <Icon size={26} />
      </div>
      <p className="cw-state-title">{title}</p>
      <p className="cw-state-desc">{description}</p>
      {action}
    </div>
  )
}
