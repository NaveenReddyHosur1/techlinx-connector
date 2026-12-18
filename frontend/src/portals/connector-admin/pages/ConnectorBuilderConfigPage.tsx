import { useEffect, useState } from 'react'
import { connectorBuilderApi } from '../../super-admin/connector-builder/api'
import { PageHeader, Panel } from '../../super-admin/components/AdminUi'
import {
  PUBLISH_TECHLINX_DEV_LABEL,
  TECHLINX_DEV_PORTAL_HOST,
} from '../../super-admin/tenants/constants'

export default function ConnectorBuilderConfigPage() {
  const [summary, setSummary] = useState<{ total: number; published: number; draft: number } | null>(null)

  useEffect(() => {
    connectorBuilderApi
      .summary()
      .then(s => setSummary({ total: s.total, published: s.published, draft: s.draft }))
      .catch(() => setSummary(null))
  }, [])

  return (
    <>
      <PageHeader
        eyebrow="BUILD"
        title="Connector builder config"
        desc="Environment defaults for certifying and publishing connectors into Techlinx Dev."
      />
      <Panel title="Publish target" subtitle="Where Super Admin routes customer tenants">
        <dl className="sa-kv-dl">
          <div><dt>Environment label</dt><dd><b>{PUBLISH_TECHLINX_DEV_LABEL}</b></dd></div>
          <div><dt>Portal URL</dt><dd><code>{TECHLINX_DEV_PORTAL_HOST}</code></dd></div>
          <div><dt>API base (local)</dt><dd><code>http://localhost:8000/api/v1</code></dd></div>
        </dl>
      </Panel>
      <Panel title="Builder sandbox" subtitle="Prototype defaults for Connector Builder runs">
        <dl className="sa-kv-dl">
          <div><dt>Test environment</dt><dd>Sandbox</dd></div>
          <div><dt>Simulated tests</dt><dd>Enabled (no live ATS credentials required)</dd></div>
          <div><dt>Versioning</dt><dd>Semantic connector versions · Draft → Testing → Published</dd></div>
        </dl>
      </Panel>
      <Panel title="ATS inventory" subtitle="Counts from the shared Connector Builder database">
        {summary ? (
          <p className="sa-muted" style={{ margin: 0 }}>
            <b>{summary.total}</b> ATS version{summary.total === 1 ? '' : 's'} total ·{' '}
            <b>{summary.published}</b> published · <b>{summary.draft}</b> draft
          </p>
        ) : (
          <p className="sa-muted">Could not load builder summary. Ensure the API is running on port 8000.</p>
        )}
      </Panel>
    </>
  )
}