import { Check } from 'lucide-react'

export default function ProgressStepper({ steps = [], currentStep = 0, ariaLabel = 'Application steps' }) {
  return (
    <ol aria-label={ariaLabel} className="cw-stepper-rail">
      {steps.map((item, idx) => {
        const label = typeof item === 'string' ? item : item.label
        const caption = typeof item === 'string' ? `Step ${idx + 1}` : item.caption
        const active = idx === currentStep
        const done = idx < currentStep

        return (
          <li
            key={label}
            aria-current={active ? 'step' : undefined}
            className={`cw-stepper-item${active ? ' active' : done ? ' done' : ''}`}
          >
            <span className="cw-stepper-num" aria-hidden="true">
              {done ? <Check size={14} /> : idx + 1}
            </span>
            <div style={{ minWidth: 0 }}>
              {caption && (
                <p className="cw-mono" style={{ fontSize: '0.68rem', color: 'var(--cw-text-muted)', textTransform: 'uppercase' }}>
                  {caption}
                </p>
              )}
              <span style={{ fontSize: '0.84rem', fontWeight: active ? 700 : 600, color: 'var(--cw-heading)', display: 'block' }}>
                {label}
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
