export type DocKind = 'frontend' | 'backend' | 'database' | 'css' | 'config'

export type DocFile = {
  name: string
  path: string
  kind: DocKind
  summary?: string
}

export type DocPortal = {
  id: string
  title: string
  devUrl?: string
  description: string
  files: DocFile[]
}

function f(
  name: string,
  path: string,
  kind: DocKind,
  summary?: string,
): DocFile {
  return { name, path, kind, summary }
}

export const DEV_URLS = [
  { label: 'Workspace', url: 'http://app.localhost:5173/' },
  { label: 'Super Admin', url: 'http://super-admin.localhost:5173/ · http://localhost:5173/super-admin' },
  { label: 'Connector Admin (Techlinx Dev)', url: 'http://connector.localhost:5173/ · http://localhost:5173/connector-admin' },
  { label: 'Tenant Admin', url: 'http://tenant.localhost:5173/ · http://localhost:5173/tenant-admin' },
  { label: 'API', url: 'http://localhost:8000/api/v1 · docs http://localhost:8000/docs' },
] as const

export const DOCUMENTATION_PORTALS: DocPortal[] = [
  {
    id: 'shell',
    title: 'App shell & routing',
    description: 'Entry point, portal resolution, shared API client, global styles.',
    files: [
      f('main.tsx', 'frontend/src/main.tsx', 'frontend', 'React bootstrap'),
      f('App.tsx', 'frontend/src/App.tsx', 'frontend', 'Portal switch: workspace / super-admin / connector / tenant'),
      f('api.ts', 'frontend/src/api.ts', 'frontend', 'fetch wrapper, dev proxy /api/v1'),
      f('styles.css', 'frontend/src/styles.css', 'css', 'Workspace global styles'),
      f('routing.ts', 'frontend/src/portals/routing.ts', 'frontend', 'Subdomains, PORTAL_PATHS, resolvePortal'),
      f('vite.config.ts', 'frontend/vite.config.ts', 'config', 'Dev server, API proxy to :8000'),
    ],
  },
  {
    id: 'super-admin',
    title: 'Super Admin portal',
    devUrl: 'http://localhost:5173/super-admin',
    description: 'Platform console: dashboard, tenants, Connector Builder, licenses (mock modules).',
    files: [
      f('SuperAdminPortal.tsx', 'frontend/src/portals/super-admin/SuperAdminPortal.tsx', 'frontend', 'Auth gate + SuperAdminApp'),
      f('SuperAdminLogin.tsx', 'frontend/src/portals/super-admin/SuperAdminLogin.tsx', 'frontend'),
      f('SuperAdminApp.tsx', 'frontend/src/portals/super-admin/SuperAdminApp.tsx', 'frontend', 'Sidebar shell, view routing, tenant state'),
      f('navigation.ts', 'frontend/src/portals/super-admin/navigation.ts', 'frontend', 'Sidebar nav items'),
      f('types.ts', 'frontend/src/portals/super-admin/types.ts', 'frontend', 'View ids, Tenant types'),
      f('super-admin.css', 'frontend/src/portals/super-admin/super-admin.css', 'css', 'Console layout, tenant table, dashboard, publish menu'),
      f('DashboardPage.tsx', 'frontend/src/portals/super-admin/pages/DashboardPage.tsx', 'frontend', 'Live tenant + ATS KPIs'),
      f('TenantManagement.tsx', 'frontend/src/portals/super-admin/pages/TenantManagement.tsx', 'frontend', 'List, create, detail, table UI'),
      f('SuperAdminModules.tsx', 'frontend/src/portals/super-admin/pages/SuperAdminModules.tsx', 'frontend', 'Licenses, library, monitoring, etc.'),
      f('DocumentationPage.tsx', 'frontend/src/portals/super-admin/pages/DocumentationPage.tsx', 'frontend', 'This documentation UI'),
      f('manifest.ts', 'frontend/src/portals/super-admin/documentation/manifest.ts', 'frontend', 'File index data for Documentation page'),
      f('AdminUi.tsx', 'frontend/src/portals/super-admin/components/AdminUi.tsx', 'frontend', 'PageHeader, Panel, buttons, tables'),
      f('mock/data.ts', 'frontend/src/portals/super-admin/mock/data.ts', 'frontend', 'Demo metrics, licenses, connectors'),
    ],
  },
  {
    id: 'super-admin-tenants',
    title: 'Super Admin · Customer tenants',
    description: 'DB-backed tenants, publish to Techlinx Dev, Super Admin UI.',
    files: [
      f('api.ts', 'frontend/src/portals/super-admin/tenants/api.ts', 'frontend', 'REST /tenants'),
      f('mapTenant.ts', 'frontend/src/portals/super-admin/tenants/mapTenant.ts', 'frontend', 'API row → UI Tenant'),
      f('constants.ts', 'frontend/src/portals/super-admin/tenants/constants.ts', 'frontend', 'Techlinx Dev labels, categories'),
      f('PublishMenu.tsx', 'frontend/src/portals/super-admin/tenants/PublishMenu.tsx', 'frontend', 'Publish to Techlinx Dev dropdown'),
    ],
  },
  {
    id: 'connector-builder',
    title: 'Super Admin · Connector Builder',
    description: 'ATS CRUD, wizard, marketplace, saved grid/table.',
    files: [
      f('paths.ts', 'frontend/src/portals/super-admin/connector-builder/paths.ts', 'frontend', '/super-admin/connector-builder routes'),
      f('api.ts', 'frontend/src/portals/super-admin/connector-builder/api.ts', 'frontend', 'REST /connector-builder'),
      f('types.ts', 'frontend/src/portals/super-admin/connector-builder/types.ts', 'frontend'),
      f('constants.ts', 'frontend/src/portals/super-admin/connector-builder/constants.ts', 'frontend', 'Wizard steps, hints'),
      f('connector-builder.css', 'frontend/src/portals/super-admin/connector-builder/connector-builder.css', 'css', 'Builder forms, tables, marketplace'),
      f('ConnectorBuilderLanding.tsx', 'frontend/src/portals/super-admin/connector-builder/ConnectorBuilderLanding.tsx', 'frontend', 'Cards / table toggle, Add ATS'),
      f('ConnectorBuilderNew.tsx', 'frontend/src/portals/super-admin/connector-builder/ConnectorBuilderNew.tsx', 'frontend', 'Quick create ATS'),
      f('ConnectorBuilderWizard.tsx', 'frontend/src/portals/super-admin/connector-builder/ConnectorBuilderWizard.tsx', 'frontend', 'Multi-step config wizard'),
      f('ConnectorBuilderDetail.tsx', 'frontend/src/portals/super-admin/connector-builder/ConnectorBuilderDetail.tsx', 'frontend', 'Version detail'),
      f('SavedAtsTable.tsx', 'frontend/src/portals/super-admin/connector-builder/SavedAtsTable.tsx', 'frontend'),
      f('SavedAtsGrid.tsx', 'frontend/src/portals/super-admin/connector-builder/SavedAtsGrid.tsx', 'frontend'),
      f('ConnectorMarketplace.tsx', 'frontend/src/portals/super-admin/connector-builder/ConnectorMarketplace.tsx', 'frontend'),
      f('marketplace.ts', 'frontend/src/portals/super-admin/connector-builder/marketplace.ts', 'frontend', 'ATS presets'),
      f('wizardSteps.tsx', 'frontend/src/portals/super-admin/connector-builder/wizardSteps.tsx', 'frontend'),
      f('atsCode.ts', 'frontend/src/portals/super-admin/connector-builder/atsCode.ts', 'frontend'),
      f('resolveAtsCode.ts', 'frontend/src/portals/super-admin/connector-builder/resolveAtsCode.ts', 'frontend'),
    ],
  },
  {
    id: 'connector-admin',
    title: 'Connector Admin portal (Techlinx Dev)',
    devUrl: 'http://connector.localhost:5173/',
    description: 'Same console shell as Super Admin: dashboard, published tenants, builders, licences.',
    files: [
      f('ConnectorAdminPortal.tsx', 'frontend/src/portals/connector-admin/ConnectorAdminPortal.tsx', 'frontend'),
      f('ConnectorAdminLogin.tsx', 'frontend/src/portals/connector-admin/ConnectorAdminLogin.tsx', 'frontend'),
      f('ConnectorAdminApp.tsx', 'frontend/src/portals/connector-admin/ConnectorAdminApp.tsx', 'frontend', 'Sidebar + routes'),
      f('navigation.ts', 'frontend/src/portals/connector-admin/navigation.ts', 'frontend'),
      f('paths.ts', 'frontend/src/portals/connector-admin/paths.ts', 'frontend', 'connector.localhost vs /connector-admin paths'),
      f('types.ts', 'frontend/src/portals/connector-admin/types.ts', 'frontend'),
      f('connector-admin.css', 'frontend/src/portals/connector-admin/connector-admin.css', 'css', 'Portal-specific overrides (minimal)'),
      f('ConnectorDashboardPage.tsx', 'frontend/src/portals/connector-admin/pages/ConnectorDashboardPage.tsx', 'frontend'),
      f('ConnectorTenantsPage.tsx', 'frontend/src/portals/connector-admin/pages/ConnectorTenantsPage.tsx', 'frontend', 'Published tenants table'),
      f('ConnectorBuilderConfigPage.tsx', 'frontend/src/portals/connector-admin/pages/ConnectorBuilderConfigPage.tsx', 'frontend'),
      f('ConnectorAdminPlaceholder.tsx', 'frontend/src/portals/connector-admin/ConnectorAdminPlaceholder.tsx', 'frontend', 'Legacy placeholder (unused)'),
    ],
  },
  {
    id: 'tenant-admin',
    title: 'Tenant Admin portal',
    devUrl: 'http://tenant.localhost:5173/',
    description: 'Customer tenant administration (login + shell).',
    files: [
      f('TenantAdminPortal.tsx', 'frontend/src/portals/tenant-admin/TenantAdminPortal.tsx', 'frontend'),
      f('TenantAdminLogin.tsx', 'frontend/src/portals/tenant-admin/TenantAdminLogin.tsx', 'frontend'),
      f('navigation.ts', 'frontend/src/portals/tenant-admin/navigation.ts', 'frontend'),
    ],
  },
  {
    id: 'shared',
    title: 'Shared portals',
    description: 'Auth, login layout, published tenants panel, workspace.',
    files: [
      f('portalAuth.ts', 'frontend/src/portals/shared/portalAuth.ts', 'frontend', 'Demo credentials per portal'),
      f('usePortalLoginGate.ts', 'frontend/src/portals/shared/usePortalLoginGate.ts', 'frontend'),
      f('PortalLoginLayout.tsx', 'frontend/src/portals/shared/PortalLoginLayout.tsx', 'frontend'),
      f('portal-login.css', 'frontend/src/portals/shared/portal-login.css', 'css', 'Login themes: super-admin, connector, tenant'),
      f('shellMeta.ts', 'frontend/src/portals/shared/shellMeta.ts', 'frontend', 'Breadcrumbs, avatars'),
      f('PublishedTenantsPanel.tsx', 'frontend/src/portals/shared/PublishedTenantsPanel.tsx', 'frontend', 'dev_team / tenant_env tenant tables'),
      f('WorkspaceShell.tsx', 'frontend/src/portals/workspace/WorkspaceShell.tsx', 'frontend', 'Main workspace UI'),
    ],
  },
  {
    id: 'backend',
    title: 'Backend (FastAPI)',
    description: 'SQLite API on port 8000, prefix /api/v1.',
    files: [
      f('main.py', 'backend/app/main.py', 'backend', 'App factory, CORS, routers'),
      f('config.py', 'backend/app/config.py', 'backend', 'CORS origins, database URL'),
      f('database.py', 'backend/app/database.py', 'backend', 'SQLAlchemy engine/session'),
      f('models.py', 'backend/app/models.py', 'backend', 'Connections, ATS, CustomerTenant, …'),
      f('schemas.py', 'backend/app/schemas.py', 'backend'),
      f('schemas_tenants.py', 'backend/app/schemas_tenants.py', 'backend', 'Tenant API schemas'),
      f('schemas_connector_builder.py', 'backend/app/schemas_connector_builder.py', 'backend'),
      f('routers/tenants.py', 'backend/app/routers/tenants.py', 'backend', 'Tenant CRUD, publish, filter dev_team'),
      f('routers/connector_builder.py', 'backend/app/routers/connector_builder.py', 'backend', 'ATS list/create/patch/delete/publish'),
      f('routers/connections.py', 'backend/app/routers/connections.py', 'backend'),
      f('routers/workflows.py', 'backend/app/routers/workflows.py', 'backend'),
      f('routers/executions.py', 'backend/app/routers/executions.py', 'backend'),
      f('routers/unified_api.py', 'backend/app/routers/unified_api.py', 'backend'),
      f('routers/health.py', 'backend/app/routers/health.py', 'backend'),
      f('services/connector_builder_service.py', 'backend/app/services/connector_builder_service.py', 'backend'),
      f('services/connector_engine.py', 'backend/app/services/connector_engine.py', 'backend'),
      f('.env.example', 'backend/.env.example', 'config', 'Copy to .env locally'),
      f('Dockerfile', 'backend/Dockerfile', 'config'),
    ],
  },
  {
    id: 'database',
    title: 'Database',
    description: 'Local SQLite file (not in git — share separately).',
    files: [
      f(
        'techlinx_connect.db',
        'backend/techlinx_connect.db',
        'database',
        'Customer tenants, ATS connectors, versions; created at API startup if missing',
      ),
    ],
  },
  {
    id: 'repo',
    title: 'Repository',
    description: 'Git ignore rules and root readme.',
    files: [
      f('.gitignore', '.gitignore', 'config', 'Ignores .venv, node_modules, *.db'),
      f('README.md', 'README.md', 'config'),
    ],
  },
]

export function allDocFiles(): DocFile[] {
  return DOCUMENTATION_PORTALS.flatMap(p => p.files)
}