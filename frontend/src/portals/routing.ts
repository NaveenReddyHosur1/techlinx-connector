export type PortalId = 'workspace' | 'super-admin' | 'tenant-admin' | 'connector-admin'

export const PORTAL_PATHS: Record<PortalId, string> = {
  workspace: '/',
  'super-admin': '/super-admin',
  'tenant-admin': '/tenant-admin',
  'connector-admin': '/connector-admin',
}

/** First DNS label → portal (subdomain-style URLs in dev, e.g. super-admin.localhost). */
export const PORTAL_SUBDOMAINS: Record<string, PortalId> = {
  app: 'workspace',
  www: 'workspace',
  'super-admin': 'super-admin',
  tenant: 'tenant-admin',
  connector: 'connector-admin',
}

export function normalizePath(path: string) {
  if (path.length > 1 && path.endsWith('/')) return path.slice(0, -1)
  return path || '/'
}

export function portalFromHostname(hostname: string): PortalId | null {
  const host = hostname.toLowerCase()
  if (host === 'localhost' || host === '127.0.0.1') return null
  const label = host.split('.')[0]
  return PORTAL_SUBDOMAINS[label] ?? null
}

export function portalFromPath(pathname: string): PortalId {
  const path = normalizePath(pathname)
  if (path === '/super-admin' || path.startsWith('/super-admin/')) return 'super-admin'
  if (path === '/tenant-admin' || path.startsWith('/tenant-admin/')) return 'tenant-admin'
  if (path === '/connector-admin' || path.startsWith('/connector-admin/')) return 'connector-admin'
  return 'workspace'
}

export function resolvePortal(hostname = window.location.hostname, pathname = window.location.pathname): PortalId {
  return portalFromHostname(hostname) ?? portalFromPath(pathname)
}

export function portalUrls(port = window.location.port ? `:${window.location.port}` : '') {
  const proto = window.location.protocol
  return {
    workspace: `${proto}//app.localhost${port}/`,
    superAdmin: `${proto}//super-admin.localhost${port}/`,
    tenantAdmin: `${proto}//tenant.localhost${port}/`,
    connectorAdmin: `${proto}//connector.localhost${port}/`,
    workspacePath: '/',
    superAdminPath: PORTAL_PATHS['super-admin'],
    superAdminLoginPath: '/super-admin/login',
    tenantAdminPath: PORTAL_PATHS['tenant-admin'],
    tenantAdminLoginPath: '/tenant-admin/login',
    connectorAdminPath: PORTAL_PATHS['connector-admin'],
    connectorAdminLoginPath: '/connector-admin/login',
  }
}