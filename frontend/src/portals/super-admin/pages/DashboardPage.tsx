import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  Activity,
  ArrowRight,
  Building2,
  FileKey,
  Play,
  RefreshCw,
  TrendingUp,
  Zap,
} from 'lucide-react'
import { connectorBuilderApi } from '../connector-builder/api'
import { DASHBOARD_METRICS, LICENSES } from '../mock/data'
import { PageHeader, PrimaryBtn } from '../components/AdminUi'

type Props = {
  onNavigate: (target: string) => void
  tenantTotal: number
  tenantActive: number
  tenantsLoading?: boolean
  onRefreshTenants: () => void
}

const QUICK_LINKS = [
  { label: 'Create tenant', target: 'tenant-create', icon: Building2 },
  { label: 'Create license', target: 'license-create', icon: FileKey },
  { label: 'Connector library', target: 'connector-library', icon: Zap },
  { label: 'View executions', target: 'executions', icon: Play },
] as const

export default function DashboardPage({
  onNavigate,
  tenantTotal,
  tenantActive,
  tenantsLoading,
  onRefreshTenants,
}: Props) {
  const m = DASHBOARD_METRICS
  const [pulse, setPulse] = useState(false)
  const [publishedConnectors, setPublishedConnectors] = useState<number | null>(null)

  const activeLicenses = LICENSES.filter(l => l.status === 'Active').length
  const expiringLicenses = LICENSES.filter(l => l.status === 'Expiring').length

  const loadConnectorSummary = useCallback(async () => {
    try {
      const summary = await connectorBuilderApi.summary()
      setPublishedConnectors(summary.published)
    } catch {
      setPublishedConnectors(null)
    }
  }, [])

  useEffect(() => {
    void loadConnectorSummary()
  }, [loadConnectorSummary])

  const refresh = () => {
    setPulse(true)
    onRefreshTenants()
    void loadConnectorSummary()
    window.setTimeout(() => setPulse(false), 600)
  }

  const tenantActiveDisplay = tenantsLoading ? '…' : String(tenantActive)
  const tenantTotalHint = tenantsLoading ? 'Loading tenants…' : `${tenantTotal} total tenants`
  const connectorHint =
    publishedConnectors === null
      ? `${m.publishedConnectors} published connectors (demo)`
      : `${publishedConnectors} published ATS in Connector Builder`

  return (
    <div className="sa-dash">
      <PageHeader
        eyebrow="SUPER ADMIN"
        title="Platform dashboard"
        desc="Summary metrics and shortcuts. Customer tenant counts reflect the database."
        action={(
          <div className="sa-dash-header-actions">
            <button type="button" className={`sa-btn sa-dash-refresh ${pulse ? 'is-pulse' : ''}`} onClick={refresh}>
              <RefreshCw size={14} /> Refresh
            </button>
            <PrimaryBtn onClick={() => onNavigate('tenant-create')}>+ Create tenant</PrimaryBtn>
          </div>
        )}
      />

      <div className="sa-dash-status" aria-live="polite">
        <span className="sa-dash-status-dot" />
        Platform operational · {m.todayExecutions.toLocaleString()} runs today · {m.successRate} success (24h)
      </div>

      <div className="sa-dash-kpi-grid">
        <KpiCard
          icon={<Building2 size={18} />}
          label="Active customers"
          value={tenantActiveDisplay}
          hint={tenantTotalHint}
          tone="blue"
          onClick={() => onNavigate('tenants')}
        />
        <KpiCard
          icon={<FileKey size={18} />}
          label="Licenses at risk"
          value={String(expiringLicenses)}
          hint={`${activeLicenses} active licenses`}
          tone="orange"
          onClick={() => onNavigate('licenses')}
        />
        <KpiCard
          icon={<Activity size={18} />}
          label="Today’s executions"
          value={m.todayExecutions.toLocaleString()}
          hint="All tenants"
          tone="green"
          onClick={() => onNavigate('executions')}
        />
        <KpiCard
          icon={<TrendingUp size={18} />}
          label="API performance"
          value={m.avgResponseMs}
          hint={connectorHint}
          tone="purple"
          onClick={() => onNavigate('monitoring')}
        />
      </div>

      <div className="sa-dash-quick">
        {QUICK_LINKS.map(item => {
          const Icon = item.icon
          return (
            <button key={item.target} type="button" className="sa-dash-quick-card" onClick={() => onNavigate(item.target)}>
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

function KpiCard({
  icon,
  label,
  value,
  hint,
  tone,
  onClick,
}: {
  icon: ReactNode
  label: string
  value: string
  hint: string
  tone: 'blue' | 'green' | 'orange' | 'purple'
  onClick: () => void
}) {
  return (
    <button type="button" className={`sa-dash-kpi tone-${tone}`} onClick={onClick}>
      <span className="sa-dash-kpi-icon">{icon}</span>
      <span className="sa-dash-kpi-label">{label}</span>
      <strong>{value}</strong>
      <small>{hint}</small>
    </button>
  )
}