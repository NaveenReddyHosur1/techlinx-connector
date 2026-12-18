import type { AtsConnectorVersion } from './types'

type Props = {
  items: AtsConnectorVersion[]
  loading: boolean
  onOpen: (id: number) => void
}

function iconTone(name: string) {
  const tones = ['blue', 'sky', 'violet', 'green', 'teal', 'purple', 'amber', 'cyan']
  let n = 0
  for (let i = 0; i < name.length; i++) n += name.charCodeAt(i)
  return tones[n % tones.length]
}

export default function SavedAtsGrid({ items, loading, onOpen }: Props) {
  if (loading) {
    return <p className="sa-muted cb-market-empty">Loading saved ATS connectors…</p>
  }

  return (
    <section className="cb-market-section">
      <div className="cb-market-grid">
        {items.map(row => (
          <button
            key={row.id}
            type="button"
            className="cb-market-card cb-market-card-simple"
            onClick={() => onOpen(row.id)}
          >
            {row.logo_url
              ? <img src={row.logo_url} alt="" className="cb-market-icon cb-market-icon-img" />
              : (
                <span className={`cb-market-icon tone-${iconTone(row.ats_name)}`} aria-hidden="true">
                  {row.ats_name.slice(0, 1).toUpperCase()}
                </span>
              )}
            <span className="cb-market-name">{row.ats_name}</span>
          </button>
        ))}
      </div>
      {items.length === 0 && (
        <p className="sa-muted cb-saved-hint">No ATS saved yet. Use <b>Add ATS</b> to create one in the database.</p>
      )}
    </section>
  )
}