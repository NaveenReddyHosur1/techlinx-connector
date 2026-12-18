import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { DataTable, MetricCard, Panel } from '../components/AdminUi'
import {
  allDocFiles,
  DEV_URLS,
  DOCUMENTATION_PORTALS,
  type DocKind,
} from '../documentation/manifest'

const KIND_LABELS: Record<DocKind, string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  database: 'Database',
  css: 'CSS',
  config: 'Config',
}

const FILTERS: Array<DocKind | 'all'> = ['all', 'frontend', 'backend', 'database', 'css', 'config']

function kindPillClass(kind: DocKind): string {
  if (kind === 'frontend') return 'good'
  if (kind === 'backend') return 'good'
  if (kind === 'database') return 'warn'
  if (kind === 'css') return 'muted'
  return 'muted'
}

export default function DocumentationPage() {
  const [filter, setFilter] = useState<DocKind | 'all'>('all')
  const [q, setQ] = useState('')

  const allFiles = useMemo(() => allDocFiles(), [])
  const totalCount = allFiles.length
  const frontendCount = allFiles.filter(f => f.kind === 'frontend').length
  const backendCount = allFiles.filter(f => f.kind === 'backend').length

  const sections = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return DOCUMENTATION_PORTALS.map(section => {
      const files = section.files.filter(file => {
        if (filter !== 'all' && file.kind !== filter) return false
        if (!needle) return true
        const hay = `${file.name} ${file.path} ${file.summary ?? ''} ${section.title}`.toLowerCase()
        return hay.includes(needle)
      })
      return { ...section, files }
    }).filter(s => s.files.length > 0)
  }, [filter, q])

  const visibleCount = sections.reduce((n, s) => n + s.files.length, 0)

  return (
    <div className="sa-tenant-page sa-docs-page">
      <div className="sa-tenant-list-head">
        <div>
          <span className="sa-eyebrow">DEVELOPERS</span>
          <h2 className="sa-tenant-list-title">Documentation</h2>
          <p className="sa-tenant-list-desc">
            {totalCount} tracked files · {DOCUMENTATION_PORTALS.length} sections · Super Admin, Connector Admin,
            Tenant Admin, backend, database &amp; CSS paths
          </p>
        </div>
      </div>

      <div className="sa-metric-grid sa-docs-metrics">
        <MetricCard label="Total files" value={String(totalCount)} hint="In manifest" tone="blue" />
        <MetricCard label="Portal sections" value={String(DOCUMENTATION_PORTALS.length)} hint="Grouped areas" tone="purple" />
        <MetricCard label="Frontend" value={String(frontendCount)} hint="TS / TSX" tone="green" />
        <MetricCard label="Backend" value={String(backendCount)} hint="Python API" tone="orange" />
      </div>

      <Panel title="Local dev URLs" subtitle="Open each admin portal in the browser (Vite on port 5173)">
        <DataTable
          headers={['PORTAL', 'URL']}
          rows={DEV_URLS.map(row => [
            <b key={row.label}>{row.label}</b>,
            <span className="sa-docs-url-cell" key={`${row.label}-u`}>{row.url}</span>,
          ])}
        />
      </Panel>

      <div className="sa-filter sa-tenant-filter sa-docs-filter">
        <Search size={16} />
        <input
          placeholder="Search file name, path, or notes…"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <span className="sa-muted sa-docs-result-count">
          {visibleCount} of {totalCount}
        </span>
      </div>

      <div className="sa-chips sa-docs-chips" role="tablist" aria-label="Filter by type">
        {FILTERS.map(id => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={filter === id}
            className={`sa-chip ${filter === id ? 'on' : ''}`}
            onClick={() => setFilter(id)}
          >
            {id === 'all' ? 'All types' : KIND_LABELS[id]}
          </button>
        ))}
      </div>

      {sections.length === 0 && (
        <section className="sa-panel sa-data-directory sa-tenant-directory">
          <p className="sa-muted sa-tenant-empty">No files match your search. Try another filter or clear the query.</p>
        </section>
      )}

      {sections.map(section => (
        <section key={section.id} className="sa-panel sa-data-directory sa-tenant-directory sa-docs-block">
          <div className="sa-panel-head sa-docs-block-head">
            <div>
              <span className="sa-eyebrow">{section.id.replace(/-/g, ' ').toUpperCase()}</span>
              <h3>{section.title}</h3>
              <p>
                {section.description}
                {section.devUrl ? (
                  <>
                    {' '}
                    · <span className="sa-docs-dev-url">{section.devUrl}</span>
                  </>
                ) : null}
              </p>
            </div>
            <span className="sa-pill muted">{section.files.length} files</span>
          </div>
          <div className="sa-table-wrap">
            <table className="sa-table sa-data-table sa-tenant-table sa-docs-table">
              <colgroup>
                <col className="sa-docs-col-file" />
                <col className="sa-docs-col-path" />
                <col className="sa-docs-col-type" />
                <col className="sa-docs-col-note" />
              </colgroup>
              <thead>
                <tr>
                  <th>FILE</th>
                  <th>PATH (REPO ROOT)</th>
                  <th>TYPE</th>
                  <th>NOTES</th>
                </tr>
              </thead>
              <tbody>
                {section.files.map(file => (
                  <tr key={`${section.id}-${file.path}`}>
                    <td className="sa-docs-file-cell">
                      <span className="sa-tenant-ats-name">{file.name}</span>
                    </td>
                    <td className="sa-tenant-cell-email sa-docs-path-cell" title={file.path}>
                      {file.path}
                    </td>
                    <td>
                      <span className={`sa-pill ${kindPillClass(file.kind)}`}>{KIND_LABELS[file.kind]}</span>
                    </td>
                    <td className="sa-tenant-cell-muted">{file.summary ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  )
}