import { normalizePath, portalFromHostname } from '../routing'
import type { ConnectorAdminView } from './types'

/** Path prefix: `/connector-admin` on localhost; `''` on connector.localhost */
export function connectorAdminBase(): string {
  return portalFromHostname(window.location.hostname) === 'connector-admin' ? '' : '/connector-admin'
}

export function connectorAdminPath(view: ConnectorAdminView): string {
  const base = connectorAdminBase()
  const home = base || '/'
  const map: Partial<Record<ConnectorAdminView, string>> = {
    dashboard: home,
    tenants: `${base}/tenants`,
    'connector-builder-config': `${base}/connector-builder-config`,
    builders: `${base}/builders`,
    'admin-licences': `${base}/admin-licences`,
    'admin-licence-create': `${base}/admin-licences/create`,
  }
  return map[view] ?? `${base}/${view}`
}

export const BUILDERS_SEGMENT = 'builders'

export function connectorBuilderPathsForPortal() {
  const base = connectorAdminBase()
  const root = `${base}/${BUILDERS_SEGMENT}`.replace('//', '/')
  return {
    list: root,
    new: `${root}/new`,
    edit: (versionId: number | string) => `${root}/edit/${versionId}`,
    detail: (versionId: number | string) => `${root}/${versionId}`,
  }
}

export type ConnectorAdminRouteState = {
  view: ConnectorAdminView
  builderVersionId: number | null
}

export function normalizeConnectorAdminPath(pathname: string): string {
  let path = normalizePath(pathname)
  const base = connectorAdminBase()
  if (base && path.startsWith(base)) {
    path = path.slice(base.length) || '/'
  }
  if (!base && path.startsWith('/connector-admin')) {
    path = path.slice('/connector-admin'.length) || '/'
  }
  return path || '/'
}

export function parseConnectorAdminRoute(pathname: string): ConnectorAdminRouteState {
  const path = normalizeConnectorAdminPath(pathname)
  const builderRoot = `/${BUILDERS_SEGMENT}`

  if (path === '/' || path === '') {
    return { view: 'dashboard', builderVersionId: null }
  }
  if (path === '/tenants') {
    return { view: 'tenants', builderVersionId: null }
  }
  if (path === '/connector-builder-config') {
    return { view: 'connector-builder-config', builderVersionId: null }
  }
  if (path === builderRoot) {
    return { view: 'builders', builderVersionId: null }
  }
  if (path === `${builderRoot}/new`) {
    return { view: 'builders-wizard', builderVersionId: null }
  }
  const edit = path.match(new RegExp(`^${builderRoot}/edit/(\\d+)$`))
  if (edit) {
    return { view: 'builders-wizard', builderVersionId: Number(edit[1]) }
  }
  const detail = path.match(new RegExp(`^${builderRoot}/(\\d+)$`))
  if (detail) {
    return { view: 'builders-detail', builderVersionId: Number(detail[1]) }
  }
  if (path === '/admin-licences') {
    return { view: 'admin-licences', builderVersionId: null }
  }
  if (path === '/admin-licences/create') {
    return { view: 'admin-licence-create', builderVersionId: null }
  }
  return { view: 'dashboard', builderVersionId: null }
}