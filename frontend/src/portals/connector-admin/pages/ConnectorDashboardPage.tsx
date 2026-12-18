import { useCallback, useEffect, useState } from 'react'
import { Activity, ArrowRight, Building2, FileKey, Plug2, RefreshCw } from 'lucide-react'
import { connectorBuilderApi } from '../../super-admin/connector-builder/api'
import { mapTenantRecord } from '../../super-admin/tenants/mapTenant'
import { tenantsApi } from '../../super-admin/tenants/api'
import { PUBLISH_TECHLINX_DEV_LABEL, TECHLINX_DEV_PORTAL_HOST } from '../../super-admin/tenants/constants'
import { PageHeader, PrimaryBtn } from '../../super-admin/components/AdminUi'
import type { ConnectorAdminView } from '../types'

type Props = {
  onNavigate: (view: ConnectorAdminView) => void
}

export default function ConnectorDashboardPage({ onNavigate }: Props) {
  const [pulse, setPulse] = useState(false)
  const [publishedTenants, setPublishedTenants] = useState(0)
  const [activeTenants, setActiveTenants] = useState(0)
  const [publishedAts, setPublishedAts] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [rows, summary] = await Promise.all([
        tenantsApi.list('dev_team'),
        connectorBuilderApi.summary(),
      ])
      const mapped = rows.map(mapTenantRecord)
      setPublishedTenants(mapped.length)
      setActiveTenants(mapped.filter(t => t.status === 'Active').length)
      setPublishedAts(summary.published)
    } catch {
      setPublishedTenants(0)
      setActiveTenants(0)
      setPublishedAts(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const refresh = () => {
    setPulse(true)
    void load()
    window.setTimeout(() => setPulse(false), 600)
  }

  const quick = [
    { label: 'Published tenants', view: 'tenants' as const, icon: Building2 },
    { label: 'Connector builders', view: 'builders' as const, icon: Plug2 },
    { label: 'Admin licences', view: 'admin-licences' as const, icon: FileKey },
  ]

  return (
    <div className="sa-dash">
      <PageHeader
        eyebrow="CONNECTOR ADMIN"
        title="Platform dashboard"
        desc={`Summary for ${PUBLISH_TECHLINX_DEV_LABEL} (${TECHLINX_DEV_PORTAL_HOST}). Same console layout as Super Admin.`}
        action={(
          <div className="sa-dash-header-actions">
            <button type="button" className={`sa-btn sa-dash-refresh ${pulse ? 'is-pulse' : ''}`} onClick={refresh}>
              <RefreshCw size={14} /> Refresh
            </button>
            <PrimaryBtn onClick={() => onNavigate('builders')}>Open builders</PrimaryBtn>
          </div>
        )}
      />

      <div className="sa-dash-status" aria-live="polite">
        <span className="sa-dash-status-dot" />
        {loading ? 'Loading metrics…' : `${publishedTenants} tenant${publishedTenants === 1 ? '' : 's'} published to this environment`}
      </div>

      <div className="sa-dash-kpi-grid">
        <button type="button" className="sa-dash-kpi tone-blue" onClick={() => onNavigate('tenants')}>
          <span className="sa-dash-kpi-icon"><Building2 size={18} /></span>
          <span className="sa-dash-kpi-label">Published tenants</span>
          <strong>{loading ? '…' : String(publishedTenants)}</strong>
          <small>{loading ? '…' : `${activeTenants} active`}</small>
        </button>
        <button type="button" className="sa-dash-kpi tone-purple" onClick={() => onNavigate('builders')}>
          <span className="sa-dash-kpi-icon"><Plug2 size={18} /></span>
          <span className="sa-dash-kpi-label">Published ATS</span>
          <strong>{publishedAts === null ? '…' : String(publishedAts)}</strong>
          <small>Connector Builder</small>
        </button>
        <button type="button" className="sa-dash-kpi tone-green" onClick={() => onNavigate('connector-builder-config')}>
          <span className="sa-dash-kpi-icon"><Activity size={18} /></span>
          <span className="sa-dash-kpi-label">Environment</span>
          <strong>{PUBLISH_TECHLINX_DEV_LABEL}</strong>
          <small>Builder config</small>
        </button>
        <button type="button" className="sa-dash-kpi tone-orange" onClick={() => onNavigate('admin-licences')}>
          <span className="sa-dash-kpi-icon"><FileKey size={18} /></span>
          <span className="sa-dash-kpi-label">Licences</span>
          <strong>Demo</strong>
          <small>Admin licence control</small>
        </button>
      </div>

      <div className="sa-dash-quick">
        {quick.map(item => {
          const Icon = item.icon
          return (
            <button
              key={item.view}
              type="button"
              className="sa-dash-quick-card"
              onClick={() => onNavigate(item.view)}
            >
              <span className="sa-dash-quick-icon"><Icon size={17} /></span>
              <span>{item.label}</span>
              <ArrowRight size={14} className="sa-dash-quick-arrow" />
            </button>
          )
        })}
      </div>
    </div>
  )
}