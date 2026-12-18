import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { GhostBtn, PageHeader, PrimaryBtn, StatusPill } from '../components/AdminUi'
import { connectorBuilderApi } from './api'
import type { AtsConnectorVersion } from './types'

const TABS = [
  'Overview', 'Protocols', 'Authentication', 'Connection', 'Operations', 'Schemas',
  'Mapping', 'Test history', 'Version history', 'Assigned customers', 'Audit logs',
] as const

type Props = {
  versionId: number
  onBack: () => void
  onEdit: (id: number) => void
  onDuplicate: (id: number) => void
  onNewVersion: (id: number) => void
  onTest: (id: number) => void
  onPublish: (id: number) => void
  onDeprecate: (id: number) => void
}

export default function ConnectorBuilderDetail(props: Props) {
  const { versionId, onBack } = props
  const [tab, setTab] = useState<typeof TABS[number]>('Overview')
  const [record, setRecord] = useState<AtsConnectorVersion | null>(null)
  const [versions, setVersions] = useState<AtsConnectorVersion[]>([])
  const [tests, setTests] = useState<unknown[]>([])

  useEffect(() => {
    void (async () => {
      const row = await connectorBuilderApi.get(versionId)
      setRecord(row)
      const [vh, th] = await Promise.all([
        connectorBuilderApi.versionHistory(versionId),
        connectorBuilderApi.testHistory(versionId),
      ])
      setVersions(vh)
      setTests(th)
    })()
  }, [versionId])

  if (!record) return <p className="sa-muted">Loading connector…</p>

  const cfg = record.config

  return (
    <div className="cb-module">
      <PageHeader
        eyebrow="CONNECTOR BUILDER"
        title={record.ats_name}
        desc={`${record.ats_code} · v${record.version}`}
        action={<GhostBtn onClick={onBack}><ArrowLeft size={16} /> Back</GhostBtn>}
      />

      <header className="cb-detail-head">
        {record.logo_url
          ? <img src={record.logo_url} alt="" className="cb-logo-md" />
          : <span className="cb-logo-ph lg">{record.ats_name.slice(0, 1)}</span>}
        <div>
          <StatusPill status={record.status} />
          <p className="sa-muted">{record.vendor_name} · {(record.protocols || []).join(', ') || 'No protocols'}</p>
        </div>
        <div className="cb-detail-actions">
          {record.status === 'Draft' && <PrimaryBtn onClick={() => props.onEdit(record.id)}>Edit draft</PrimaryBtn>}
          <GhostBtn onClick={() => props.onDuplicate(record.id)}>Duplicate</GhostBtn>
          <GhostBtn onClick={() => props.onNewVersion(record.id)}>Create new version</GhostBtn>
          <GhostBtn onClick={() => props.onTest(record.id)}>Test connector</GhostBtn>
          {record.status === 'Draft' && <GhostBtn onClick={() => props.onPublish(record.id)}>Publish</GhostBtn>}
          {record.status !== 'Deprecated' && <GhostBtn onClick={() => props.onDeprecate(record.id)}>Deprecate</GhostBtn>}
        </div>
      </header>

      <nav className="cb-tabs">
        {TABS.map(t => (
          <button key={t} type="button" className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>
        ))}
      </nav>

      <section className="sa-panel">
        {tab === 'Overview' && (
          <dl className="cb-dl">
            <div><dt>Category</dt><dd>{record.category}</dd></div>
            <div><dt>Authentication</dt><dd>{record.auth_type || '—'}</dd></div>
            <div><dt>Operations</dt><dd>{record.operations_count}</dd></div>
            <div><dt>Assigned customers</dt><dd>{record.assigned_customers}</dd></div>
            <div><dt>Created</dt><dd>{new Date(record.created_at).toLocaleString()}</dd></div>
            {record.published_at && <div><dt>Published</dt><dd>{new Date(record.published_at).toLocaleString()}</dd></div>}
            <div><dt>Description</dt><dd>{String(cfg.general?.description || '—')}</dd></div>
          </dl>
        )}
        {tab === 'Protocols' && <pre className="cb-code">{JSON.stringify(cfg.protocols, null, 2)}</pre>}
        {tab === 'Authentication' && <pre className="cb-code">{JSON.stringify(cfg.authentication, null, 2)}</pre>}
        {tab === 'Connection' && <pre className="cb-code">{JSON.stringify(cfg.connection, null, 2)}</pre>}
        {tab === 'Operations' && <pre className="cb-code">{JSON.stringify(cfg.operations, null, 2)}</pre>}
        {tab === 'Schemas' && <pre className="cb-code">{JSON.stringify(cfg.schemas, null, 2)}</pre>}
        {tab === 'Mapping' && <pre className="cb-code">{JSON.stringify(cfg.mapping, null, 2)}</pre>}
        {tab === 'Test history' && <pre className="cb-code">{JSON.stringify(tests, null, 2)}</pre>}
        {tab === 'Version history' && (
          <table className="sa-table sa-data-table">
            <thead>
              <tr><th>Version</th><th>Status</th><th>Created</th><th>Published</th><th>Release notes</th></tr>
            </thead>
            <tbody>
              {versions.map(v => (
                <tr key={v.id}>
                  <td>{v.version}</td>
                  <td><StatusPill status={v.status} /></td>
                  <td>{new Date(v.created_at).toLocaleDateString()}</td>
                  <td>{v.published_at ? new Date(v.published_at).toLocaleDateString() : '—'}</td>
                  <td>{v.release_notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {tab === 'Assigned customers' && (
          <p className="sa-muted">Customer-specific connection credentials are stored separately from this master configuration. Use License Management to assign published connector version {record.id}.</p>
        )}
        {tab === 'Audit logs' && <p className="sa-muted">Audit trail integration planned — configuration changes are timestamped on each version ({record.updated_at}).</p>}
      </section>
    </div>
  )
}