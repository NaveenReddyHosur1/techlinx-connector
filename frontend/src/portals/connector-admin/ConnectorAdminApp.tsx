import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { Bell, LogOut, Menu, X } from 'lucide-react'
import { SHELL_META } from '../shared/shellMeta'
import ConnectorBuilderLanding from '../super-admin/connector-builder/ConnectorBuilderLanding'
import { connectorBuilderApi } from '../super-admin/connector-builder/api'
import { CB_WIZARD_PRESET_KEY } from '../super-admin/connector-builder/marketplace'
import ConnectorTenantsPage from './pages/ConnectorTenantsPage'
import { LicensesPage, LicenseCreatePage } from '../super-admin/pages/SuperAdminModules'
import { PUBLISH_TECHLINX_DEV_LABEL } from '../super-admin/tenants/constants'
import '../super-admin/super-admin.css'
import '../super-admin/connector-builder/connector-builder.css'
import './connector-admin.css'
import {
  CONNECTOR_ADMIN_NAV,
  CONNECTOR_NAV_GROUPS,
} from './navigation'
import {
  connectorAdminPath,
  connectorBuilderPathsForPortal,
  parseConnectorAdminRoute,
} from './paths'
import type { ConnectorAdminView } from './types'
import ConnectorBuilderConfigPage from './pages/ConnectorBuilderConfigPage'
import ConnectorDashboardPage from './pages/ConnectorDashboardPage'

const TLX_LOGO_SRC = 'https://techlinx.vercel.app/images/tlx-logo.svg'

const ConnectorBuilderNew = lazy(() => import('../super-admin/connector-builder/ConnectorBuilderNew'))
const ConnectorBuilderWizard = lazy(() => import('../super-admin/connector-builder/ConnectorBuilderWizard'))
const ConnectorBuilderDetail = lazy(() => import('../super-admin/connector-builder/ConnectorBuilderDetail'))

const meta = SHELL_META['connector-admin']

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
    <button type="button" className={`sa-console-link ${active ? 'active' : ''}`} onClick={onClick}>
      <span className="sa-console-link-icon" aria-hidden="true">{children}</span>
      <span className="sa-console-link-label">{label}</span>
    </button>
  )
}

function isNavActive(view: ConnectorAdminView, id: ConnectorAdminView): boolean {
  if (view === id) return true
  if (id === 'builders' && (view === 'builders-wizard' || view === 'builders-detail')) return true
  if (id === 'admin-licences' && view === 'admin-licence-create') return true
  return false
}

export default function ConnectorAdminApp({ onSignOut }: { onSignOut: () => void }) {
  const [view, setView] = useState<ConnectorAdminView>('dashboard')
  const [mobileNav, setMobileNav] = useState(false)
  const [builderVersionId, setBuilderVersionId] = useState<number | null>(null)
  const paths = connectorBuilderPathsForPortal()

  useEffect(() => {
    const apply = () => {
      const route = parseConnectorAdminRoute(window.location.pathname)
      setView(route.view)
      setBuilderVersionId(route.builderVersionId)
    }
    apply()
    window.addEventListener('popstate', apply)
    return () => window.removeEventListener('popstate', apply)
  }, [])

  const title =
    CONNECTOR_ADMIN_NAV.find(n => n.id === view)?.label
    ?? (view.startsWith('builders') ? 'Builders' : view.startsWith('admin-licence') ? 'Admin licences' : 'Connector admin')

  const go = (v: ConnectorAdminView) => {
    setView(v)
    setMobileNav(false)
    const next = connectorAdminPath(v)
    if (window.location.pathname + window.location.search !== next && window.location.pathname !== next) {
      window.history.pushState({}, '', next)
    }
  }

  const goBuilder = (path: string, v: ConnectorAdminView, versionId: number | null = null, presetName?: string) => {
    if (presetName) sessionStorage.setItem(CB_WIZARD_PRESET_KEY, presetName)
    setView(v)
    setBuilderVersionId(versionId)
    setMobileNav(false)
    window.history.pushState({}, '', path)
  }

  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return <ConnectorDashboardPage onNavigate={go} />
      case 'tenants':
        return <ConnectorTenantsPage />
      case 'connector-builder-config':
        return <ConnectorBuilderConfigPage />
      case 'builders':
        return (
          <ConnectorBuilderLanding
            onConfigAts={preset => goBuilder(paths.new, 'builders-wizard', null, preset)}
            onView={id => goBuilder(paths.detail(id), 'builders-detail', id)}
            onEdit={id => goBuilder(paths.edit(id), 'builders-wizard', id)}
          />
        )
      case 'builders-wizard':
        return builderVersionId ? (
          <Suspense fallback={<p className="sa-muted">Loading connector wizard…</p>}>
            <ConnectorBuilderWizard
              versionId={builderVersionId}
              editPathForId={id => paths.edit(id)}
              onBack={() => goBuilder(paths.list, 'builders', null)}
              onPublished={id => goBuilder(paths.detail(id), 'builders-detail', id)}
            />
          </Suspense>
        ) : (
          <Suspense fallback={<p className="sa-muted">Loading…</p>}>
            <ConnectorBuilderNew
              onBack={() => goBuilder(paths.list, 'builders', null)}
              onSaved={() => goBuilder(paths.list, 'builders', null)}
            />
          </Suspense>
        )
      case 'builders-detail':
        return builderVersionId ? (
          <Suspense fallback={<p className="sa-muted">Loading connector details…</p>}>
            <ConnectorBuilderDetail
              versionId={builderVersionId}
              onBack={() => goBuilder(paths.list, 'builders', null)}
              onEdit={id => goBuilder(paths.edit(id), 'builders-wizard', id)}
              onDuplicate={async id => {
                const dup = await connectorBuilderApi.duplicate(id)
                goBuilder(paths.edit(dup.id), 'builders-wizard', dup.id)
              }}
              onNewVersion={async id => {
                const nv = await connectorBuilderApi.newVersion(id)
                goBuilder(paths.edit(nv.id), 'builders-wizard', nv.id)
              }}
              onTest={id => goBuilder(paths.edit(id), 'builders-wizard', id)}
              onPublish={id => goBuilder(paths.edit(id), 'builders-wizard', id)}
              onDeprecate={async id => {
                await connectorBuilderApi.deprecate(id)
                goBuilder(paths.detail(id), 'builders-detail', id)
              }}
            />
          </Suspense>
        ) : (
          <ConnectorBuilderLanding
            onConfigAts={preset => goBuilder(paths.new, 'builders-wizard', null, preset)}
            onView={id => goBuilder(paths.detail(id), 'builders-detail', id)}
            onEdit={id => goBuilder(paths.edit(id), 'builders-wizard', id)}
          />
        )
      case 'admin-licences':
        return <LicensesPage onCreate={() => go('admin-licence-create')} />
      case 'admin-licence-create':
        return <LicenseCreatePage onCancel={() => go('admin-licences')} />
      default:
        return <ConnectorDashboardPage onNavigate={go} />
    }
  }

  return (
    <div className="sa-console">
      <aside className={`sa-console-side ${mobileNav ? 'open' : ''}`}>
        <div className="sa-console-brand sa-console-brand-logo-only">
          <div className="sa-console-mark">
            <img className="sa-console-logo" src={TLX_LOGO_SRC} alt="Techlinx Connect" />
          </div>
          <button type="button" className="sa-console-close" onClick={() => setMobileNav(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>
        <nav className="sa-console-nav">
          {CONNECTOR_NAV_GROUPS.map(group => (
            <div key={group} className="sa-console-nav-block">
              <span className="sa-console-group">{group}</span>
              {CONNECTOR_ADMIN_NAV.filter(n => n.group === group).map(item => {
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
            <NavItemButton label="Sign out" active={false} onClick={onSignOut}>
              <LogOut size={20} />
            </NavItemButton>
          </div>
        </nav>
      </aside>
      {mobileNav && <div className="sa-console-scrim" onClick={() => setMobileNav(false)} role="presentation" />}
      <main className="sa-console-main">
        <header className="sa-console-top">
          <button type="button" className="sa-console-menu" onClick={() => setMobileNav(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <div className="sa-console-crumb">
            <span>Connector admin</span> / <b>{title}</b>
          </div>
          <div className="sa-console-top-actions">
            <span className="sa-env">{PUBLISH_TECHLINX_DEV_LABEL}</span>
            <button type="button" className="sa-icon-btn" aria-label="Notifications">
              <Bell size={18} />
            </button>
            <button type="button" className="sa-avatar" onClick={onSignOut} title="Sign out" aria-label="Sign out">
              {meta.avatar}
            </button>
          </div>
        </header>
        <div className="sa-console-body">{renderView()}</div>
      </main>
    </div>
  )
}