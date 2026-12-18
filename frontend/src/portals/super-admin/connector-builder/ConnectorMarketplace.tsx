import { ATS_CATALOG } from './marketplace'

type Props = {
  search: string
  onSelect: (presetName: string) => void
}

export default function ConnectorMarketplace({ search, onSelect }: Props) {
  const q = search.trim().toLowerCase()
  const rows = q
    ? ATS_CATALOG.filter(c => c.name.toLowerCase().includes(q))
    : ATS_CATALOG

  return (
    <section className="cb-market-section">
      {rows.length === 0 ? (
        <p className="sa-muted cb-market-empty">No ATS templates match your search.</p>
      ) : (
        <div className="cb-market-grid">
          {rows.map(item => (
            <button
              key={item.id}
              type="button"
              className="cb-market-card cb-market-card-simple"
              onClick={() => onSelect(item.presetName)}
            >
              <span className={`cb-market-icon tone-${item.iconTone}`} aria-hidden="true">{item.letter}</span>
              <span className="cb-market-name">{item.name}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}