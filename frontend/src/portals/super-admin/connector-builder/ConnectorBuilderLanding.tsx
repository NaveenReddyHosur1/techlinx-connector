import { useCallback, useEffect, useState } from 'react'
import { LayoutGrid, List, Plus, Search } from 'lucide-react'
import { GhostBtn, PrimaryBtn } from '../components/AdminUi'
import { connectorBuilderApi } from './api'
import SavedAtsGrid from './SavedAtsGrid'
import SavedAtsTable from './SavedAtsTable'
import type { AtsConnectorVersion } from './types'

type ViewMode = 'cards' | 'table'

type Props = {
  onConfigAts: (presetName?: string) => void
  onView: (id: number) => void
  onEdit: (id: number) => void
}

export default function ConnectorBuilderLanding({ onConfigAts, onView, onEdit }: Props) {
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [q, setQ] = useState('')
  const [items, setItems] = useState<AtsConnectorVersion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const list = await connectorBuilderApi.list({
        search: q.trim() || undefined,
        sort: 'ats_name',
        order: 'asc',
        page: 1,
        page_size: 100,
      })
      setItems(Array.isArray(list?.items) ? list.items : [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load ATS connectors')
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [q])

  useEffect(() => { void load() }, [load])

  const openSaved = (id: number) => {
    const row = items.find(i => i.id === id)
    if (row?.status === 'Draft' || row?.status === 'Testing') onEdit(id)
    else onView(id)
  }

  const handleDelete = async (id: number) => {
    await connectorBuilderApi.remove(id)
    await load()
  }

  return (
    <div className="sa-tenant-page cb-module">
      <div className="sa-tenant-list-head">
        <div>
          <span className="sa-eyebrow">BUILD</span>
          <h2 className="sa-tenant-list-title">Connector Builder</h2>
          <p className="sa-tenant-list-desc">
            {items.length} ATS connector{items.length === 1 ? '' : 's'} saved in the database · Configure before
            customer tenant onboarding.
          </p>
        </div>
        <div className="cb-landing-actions">
          <button
            type="button"
            className={`sa-btn cb-view-toggle ${viewMode === 'table' ? 'is-active' : ''}`}
            aria-pressed={viewMode === 'table'}
            onClick={() => setViewMode(m => (m === 'table' ? 'cards' : 'table'))}
          >
            {viewMode === 'table' ? <LayoutGrid size={16} /> : <List size={16} />}
            Added ATS
          </button>
          <PrimaryBtn onClick={() => onConfigAts()}><Plus size={16} /> Add ATS</PrimaryBtn>
        </div>
      </div>

      {error && (
        <div className="cb-load-error">
          <p className="sa-tenant-form-error">{error}</p>
          <GhostBtn onClick={() => void load()}>Retry</GhostBtn>
        </div>
      )}

      <div className="sa-filter sa-tenant-filter cb-catalog-search">
        <Search size={16} />
        <input
          placeholder="Search by ATS name or code…"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
      </div>

      {viewMode === 'cards' ? (
        <SavedAtsGrid items={items} loading={loading} onOpen={openSaved} />
      ) : (
        <SavedAtsTable
          items={items}
          loading={loading}
          onOpen={openSaved}
          onDelete={handleDelete}
        />
      )}
    </div>
  )
}