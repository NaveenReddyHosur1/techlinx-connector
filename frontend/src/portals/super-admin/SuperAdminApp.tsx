import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { Bell, Grid3x3, LayoutGrid, LogOut, Menu, X } from 'lucide-react'

const TLX_LOGO_SRC = 'https://techlinx.vercel.app/images/tlx-logo.svg'
import { NAV_GROUPS, SUPER_ADMIN_NAV } from './navigation'
import type { SuperAdminView, Tenant, TenantPublishTarget } from './types'
import { mapTenantRecord } from './tenants/mapTenant'
import { tenantsApi } from './tenants/api'
import DashboardPage from './pages/DashboardPage'
import DocumentationPage from './pages/DocumentationPage'
import { TenantCreatePage, TenantDetailPage, TenantsPage } from './pages/TenantManagement'
import {
  ApiExplorerPage, AuditLogsPage, ConnectorConfigPage, ConnectorLibraryPage,
  ExecutionDetailPage, ExecutionsPage, LicenseCreatePage, LicensesPage, MappingTemplatesPage, ModulesPage,
  MonitoringPage, SettingsPage, UnifiedApisPage,
  UsersPage, WorkflowTemplatesPage, dashboardNavTarget,
} from './pages/SuperAdminModules'
import ConnectorBuilderLanding from './connector-builder/ConnectorBuilderLanding'
import { connectorBuilderApi } from './connector-builder/api'

const ConnectorBuilderNew = lazy(() => import('./connector-builder/ConnectorBuilderNew'))
const ConnectorBuilderWizard = lazy(() => import('./connector-builder/ConnectorBuilderWizard'))
const ConnectorBuilderDetail = lazy(() => import('./connector-builder/ConnectorBuilderDetail'))
import { CB_WIZARD_PRESET_KEY } from './connector-builder/marketplace'
import { connectorBuilderPaths, parseSuperAdminRoute } from './connector-builder/paths'
import './super-admin.css'
import './connector-builder/connector-builder.css'

function NavItemButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      className={`sa-console-link ${active ? 'active' : ''}`}
      onClick={onClick}
    >
      <span className="sa-console-link-icon" aria-hidden="true">{children}</span>
      <span className="sa-console-link-label">{label}</span>
    </button>
  )
}

export default function SuperAdminApp({ onSignOut }: { onSignOut: () => void }) {
  const [view, setView] = useState<SuperAdminView>('dashboard')
  const [mobileNav, setMobileNav] = useState(false)
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [tenantsLoading, setTenantsLoading] = useState(false)
  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null)

  const reloadTenants = async () => {
    setTenantsLoading(true)
    try {
      const rows = await tenantsApi.list()
      setTenants(rows.map(mapTenantRecord))
    } catch {
      setTenants([])
    } finally {
      setTenantsLoading(false)
    }
  }

  useEffect(() => {
    const loadTenantViews: SuperAdminView[] = ['dashboard', 'tenants', 'tenant-create', 'tenant-detail']
    if (loadTenantViews.includes(view)) {
      void reloadTenants()
    }
  }, [view])

  const setTenantActive = async (id: string, active: boolean) => {
    try {
      const row = await tenantsApi.setActive(id, active)
      const mapped = mapTenantRecord(row)
      setTenants(prev => prev.map(t => (t.id === id ? mapped : t)))
    } catch {
      /* keep UI unchanged on error */
    }
  }

  const publishTenant = async (id: string, target: TenantPublishTarget) => {
    const row = await tenantsApi.publish(id, target)
    const mapped = mapTenantRecord(row)
    setTenants(prev => prev.map(t => (t.id === id ? mapped : t)))
  }

  const deleteTenant = async (id: string) => {
    await tenantsApi.remove(id)
    setTenants(prev => prev.filter(t => t.id !== id))
  }
  const [connectorId, setConnectorId] = useState('c1')
  const [libraryGrid, setLibraryGrid] = useState(true)
  const [connectorVersionId, setConnectorVersionId] = useState<number | null>(null)
  const paths = connectorBuilderPaths()

  const readTenantIdFromUrl = () => {
    const id = new URLSearchParams(window.location.search).get('id')
    return id?.trim() ? id.trim() : null
  }

  useEffect(() => {
    const apply = () => {
      const route = parseSuperAdminRoute(window.location.pathname)
      setView(route.view)
      setConnectorVersionId(route.connectorVersionId)
      if (route.view === 'tenant-detail') {
        const id = readTenantIdFromUrl()
        if (id) setSelectedTenantId(id)
      }
    }
    apply()
    window.addEventListener('popstate', apply)
    return () => window.removeEventListener('popstate', apply)
  }, [])

  useEffect(() => {
    const tenantViews: SuperAdminView[] = ['dashboard', 'tenants', 'tenant-create', 'tenant-detail']
    if (!tenantViews.includes(view)) return
    const onFocus = () => { void reloadTenants() }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [view])

  const title = SUPER_ADMIN_NAV.find(n => n.id === view)?.label
    ?? (view.startsWith('connector-builder') ? 'Connector Builder'
      : view.startsWith('tenant') ? 'Tenant management'
        : view.startsWith('license') ? 'License management' : 'Super Admin')

  const go = (v: SuperAdminView, opts?: { tenantId?: string }) => {
    setView(v)
    setMobileNav(false)
    const pathMap: Partial<Record<SuperAdminView, string>> = {
      dashboard: '/super-admin',
      'connector-builder': paths.list,
      tenants: '/super-admin/tenants',
    }
    let next = pathMap[v] ?? `/super-admin/${v}`
    if (v === 'tenant-detail' && opts?.tenantId) {
      setSelectedTenantId(opts.tenantId)
      next = `/super-admin/tenant-detail?id=${encodeURIComponent(opts.tenantId)}`
    }
    const pathOnly = next.split('?')[0]
    const currentPath = window.location.pathname
    const currentSearch = window.location.search
    const targetSearch = next.includes('?') ? `?${next.split('?')[1]}` : ''
    if (currentPath !== pathOnly || currentSearch !== targetSearch) {
      window.history.pushState({}, '', next)
    }
  }

  const goConnector = (path: string, v: SuperAdminView, versionId: number | null = null, presetName?: string) => {
    if (presetName) sessionStorage.setItem(CB_WIZARD_PRESET_KEY, presetName)
    setView(v)
    setConnectorVersionId(versionId)
    setMobileNav(false)
    window.history.pushState({}, '', path)
  }

  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return (
          <DashboardPage
            onNavigate={label => go(dashboardNavTarget(label))}
            tenantTotal={tenants.length}
            tenantActive={tenants.filter(t => t.status === 'Active').length}
            tenantsLoading={tenantsLoading}
            onRefreshTenants={() => void reloadTenants()}
          />
        )
      case 'tenants':
        return (
          <TenantsPage
            tenants={tenants}
            loading={tenantsLoading}
            onCreate={() => go('tenant-create')}
            onView={t => go('tenant-detail', { tenantId: t.id })}
            onToggleActive={(id, active) => void setTenantActive(id, active)}
            onPublish={publishTenant}
          />
        )
      case 'tenant-create':
        return (
          <TenantCreatePage
            onCancel={() => go('tenants')}
            onSaved={() => go('tenants')}
          />
        )
      case 'tenant-detail': {
        const tenant = tenants.find(t => t.id === selectedTenantId)
        if (!tenant) {
          return (
            <TenantsPage
              tenants={tenants}
              loading={tenantsLoading}
              onCreate={() => go('tenant-create')}
              onView={t => go('tenant-detail', { tenantId: t.id })}
              onToggleActive={(id, active) => void setTenantActive(id, active)}
              onPublish={publishTenant}
            />
          )
        }
        return (
          <TenantDetailPage
            tenant={tenant}
            onBack={() => go('tenants')}
            onToggleActive={(id, active) => void setTenantActive(id, active)}
            onPublish={async (id, target) => {
              await publishTenant(id, target)
            }}
            onDelete={id => {
              void deleteTenant(id)
              setSelectedTenantId(null)
            }}
          />
        )
      }
      case 'licenses':
        return <LicensesPage onCreate={() => go('license-create')} />
      case 'license-create':
        return <LicenseCreatePage onCancel={() => go('licenses')} />
      case 'connector-library':
        return <ConnectorLibraryPage grid={libraryGrid} onConfigure={id => { setConnectorId(id === 'new' ? 'c6' : id); go('connector-config') }} />
      case 'connector-config':
        return <ConnectorConfigPage connectorId={connectorId} onBack={() => go('connector-library')} />
      case 'connector-builder':
        return (
          <ConnectorBuilderLanding
            onConfigAts={presetName => goConnector(paths.new, 'connector-builder-wizard', null, presetName)}
            onView={id => goConnector(paths.detail(id), 'connector-builder-detail', id)}
            onEdit={id => goConnector(paths.edit(id), 'connector-builder-wizard', id)}
          />
        )
      case 'connector-builder-wizard':
        return connectorVersionId ? (
          <Suspense fallback={<p className="sa-muted">Loading connector wizard…</p>}>
            <ConnectorBuilderWizard
              versionId={connectorVersionId}
              onBack={() => goConnector(paths.list, 'connector-builder', null)}
              onPublished={id => goConnector(paths.detail(id), 'connector-builder-detail', id)}
            />
          </Suspense>
        ) : (
          <Suspense fallback={<p className="sa-muted">Loading…</p>}>
            <ConnectorBuilderNew
              onBack={() => goConnector(paths.list, 'connector-builder', null)}
              onSaved={() => goConnector(paths.list, 'connector-builder', null)}
            />
          </Suspense>
        )
      case 'connector-builder-detail':
        return connectorVersionId ? (
          <Suspense fallback={<p className="sa-muted">Loading connector details…</p>}>
            <ConnectorBuilderDetail
              versionId={connectorVersionId}
              onBack={() => goConnector(paths.list, 'connector-builder', null)}
              onEdit={id => goConnector(paths.edit(id), 'connector-builder-wizard', id)}
              onDuplicate={async id => {
                const dup = await connectorBuilderApi.duplicate(id)
                goConnector(paths.edit(dup.id), 'connector-builder-wizard', dup.id)
              }}
              onNewVersion={async id => {
                const nv = await connectorBuilderApi.newVersion(id)
                goConnector(paths.edit(nv.id), 'connector-builder-wizard', nv.id)
              }}
              onTest={id => goConnector(paths.edit(id), 'connector-builder-wizard', id)}
              onPublish={id => goConnector(paths.edit(id), 'connector-builder-wizard', id)}
              onDeprecate={async id => {
                await connectorBuilderApi.deprecate(id)
                goConnector(paths.detail(id), 'connector-builder-detail', id)
              }}
            />
          </Suspense>
        ) : (
          <ConnectorBuilderLanding
            onConfigAts={presetName => goConnector(paths.new, 'connector-builder-wizard', null, presetName)}
            onView={id => goConnector(paths.detail(id), 'connector-builder-detail', id)}
            onEdit={id => goConnector(paths.edit(id), 'connector-builder-wizard', id)}
          />
        )
      case 'unified-apis':
        return <UnifiedApisPage />
      case 'workflow-templates':
        return <WorkflowTemplatesPage />
      case 'mapping-templates':
        return <MappingTemplatesPage />
      case 'modules':
        return <ModulesPage />
      case 'executions':
        return <ExecutionsPage onOpen={() => go('execution-detail')} />
      case 'execution-detail':
        return <ExecutionDetailPage onBack={() => go('executions')} />
      case 'monitoring':
        return <MonitoringPage />
      case 'api-explorer':
        return <ApiExplorerPage />
      case 'documentation':
        return <DocumentationPage />
      case 'users':
        return <UsersPage />
      case 'audit-logs':
        return <AuditLogsPage />
      case 'settings':
        return <SettingsPage />
      default:
        return (
          <DashboardPage
            onNavigate={label => go(dashboardNavTarget(label))}
            tenantTotal={tenants.length}
            tenantActive={tenants.filter(t => t.status === 'Active').length}
            tenantsLoading={tenantsLoading}
            onRefreshTenants={() => void reloadTenants()}
          />
        )
    }
  }

  return (
    <div className="sa-console">
      <aside className={`sa-console-side ${mobileNav ? 'open' : ''}`}>
        <div className="sa-console-brand sa-console-brand-logo-only">
          <div className="sa-console-mark">
            <img className="sa-console-logo" src={TLX_LOGO_SRC} alt="Techlinx Connect Super Admin" />
          </div>
          <button type="button" className="sa-console-close" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="sa-console-nav">
          {NAV_GROUPS.map(group => (
            <div key={group} className="sa-console-nav-block">
              <span className="sa-console-group">{group}</span>
              {SUPER_ADMIN_NAV.filter(n => n.group === group).map(item => {
                const Icon = item.icon
                return (
                  <NavItemButton
                    key={item.id}
                    label={item.label}
                    active={isNavActive(view, item.id)}
                    onClick={() => go(item.id)}
                  >
                    <Icon size={20} strokeWidth={1.75} />
                  </NavItemButton>
                )
              })}
            </div>
          ))}
          <div className="sa-console-nav-block sa-console-nav-util">
            <NavItemButton
              label={libraryGrid ? 'Library: grid view' : 'Library: table view'}
              active={false}
              onClick={() => setLibraryGrid(g => !g)}
            >
              {libraryGrid ? <LayoutGrid size={20} /> : <Grid3x3 size={20} />}
            </NavItemButton>
            <NavItemButton label="Sign out" active={false} onClick={onSignOut}>
              <LogOut size={20} />
            </NavItemButton>
          </div>
        </nav>
      </aside>
      {mobileNav && <div className="sa-console-scrim" onClick={() => setMobileNav(false)} role="presentation" />}
      <main className="sa-console-main">
        <header className="sa-console-top">
          <button type="button" className="sa-console-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="sa-console-crumb"><span>Super admin</span> / <b>{title}</b></div>
          <div className="sa-console-top-actions">
            <span className="sa-env">Production control plane</span>
            <button type="button" className="sa-icon-btn" aria-label="Notifications"><Bell size={18} /></button>
            <button type="button" className="sa-avatar" onClick={onSignOut} title="Sign out" aria-label="Sign out">SA</button>
          </div>
        </header>
        <div className="sa-console-body">{renderView()}</div>
      </main>
    </div>
  )
}

function isNavActive(view: SuperAdminView, id: SuperAdminView) {
  if (view === id) return true
  if (id === 'tenants' && view.startsWith('tenant')) return true
  if (id === 'licenses' && view.startsWith('license')) return true
  if (id === 'connector-library' && view === 'connector-config') return true
  if (id === 'connector-builder' && view.startsWith('connector-builder')) return true
  if (id === 'executions' && view === 'execution-detail') return true
  return false
}