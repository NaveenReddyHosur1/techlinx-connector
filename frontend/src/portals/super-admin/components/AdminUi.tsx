import { ArrowRight, Plus, X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

export function PageHeader({
  eyebrow,
  title,
  desc,
  action,
}: {
  eyebrow: string
  title: string
  desc: string
  action?: ReactNode
}) {
  return (
    <div className="sa-page-head">
      <div>
        <div className="sa-eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      {action}
    </div>
  )
}

export function PrimaryBtn({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" className="sa-btn sa-btn-primary" onClick={onClick}>
      {children}
    </button>
  )
}

export function GhostBtn({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" className="sa-btn" onClick={onClick}>
      {children}
    </button>
  )
}

export function MetricCard({ label, value, hint, tone = 'blue' }: { label: string; value: string; hint: string; tone?: string }) {
  return (
    <div className="sa-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{hint}</small>
      <i className={`sa-metric-tone ${tone}`} />
    </div>
  )
}

export function Panel({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="sa-panel">
      <div className="sa-panel-head">
        <div>
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function StatusPill({ status }: { status: string }) {
  const s = status.toLowerCase()
  const cls = s.includes('fail') || s.includes('revok') || s.includes('inactive') ? 'bad'
    : s.includes('expir') || s.includes('pend') || s.includes('warn') ? 'warn'
      : s.includes('draft') || s.includes('test') ? 'muted' : 'good'
  return <span className={`sa-pill ${cls}`}>{status}</span>
}

export function QuickAction({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <button type="button" className="sa-quick" onClick={onClick}>
      <Plus size={14} /> {label} <ArrowRight size={13} />
    </button>
  )
}

export function DataTable({
  headers,
  rows,
  empty,
}: {
  headers: string[]
  rows: ReactNode[][]
  empty?: string
}) {
  return (
    <div className="sa-data-directory">
      <div className="sa-table-wrap">
        <table className="sa-table sa-data-table">
          <thead>
            <tr>{headers.map(h => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && empty && <p className="sa-muted sa-data-table-empty">{empty}</p>}
      </div>
    </div>
  )
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  message: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onCancel])

  if (!open) return null

  return (
    <div
      className="sa-modal-backdrop"
      role="presentation"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onCancel()
      }}
    >
      <div className="sa-modal sa-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="sa-confirm-title">
        <div className="sa-modal-head">
          <div>
            <span className="sa-eyebrow">{danger ? 'CONFIRM' : 'ACTION'}</span>
            <h2 id="sa-confirm-title">{title}</h2>
          </div>
          <button type="button" className="sa-modal-close" onClick={onCancel} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <p className="sa-modal-message">{message}</p>
        <div className="sa-modal-actions">
          <button type="button" className="sa-btn" onClick={onCancel}>{cancelLabel}</button>
          <button
            type="button"
            className={`sa-btn ${danger ? 'sa-btn-danger' : 'sa-btn-primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}