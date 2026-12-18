import { normalizePath } from '../../routing'
import type { SuperAdminView } from '../types'

const BASE = '/super-admin'

export const CONNECTOR_BUILDER_PATH = `${BASE}/connector-builder`

export function connectorBuilderPaths() {
  return {
    list: CONNECTOR_BUILDER_PATH,
    new: `${CONNECTOR_BUILDER_PATH}/new`,
    edit: (versionId: number | string) => `${CONNECTOR_BUILDER_PATH}/edit/${versionId}`,
    detail: (versionId: number | string) => `${CONNECTOR_BUILDER_PATH}/${versionId}`,
  }
}

export type SuperAdminRouteState = {
  view: SuperAdminView
  connectorVersionId: number | null
}

export function parseSuperAdminRoute(pathname: string): SuperAdminRouteState {
  const path = normalizePath(pathname)
  if (path === CONNECTOR_BUILDER_PATH) {
    return { view: 'connector-builder', connectorVersionId: null }
  }
  if (path === `${CONNECTOR_BUILDER_PATH}/new`) {
    return { view: 'connector-builder-wizard', connectorVersionId: null }
  }
  const edit = path.match(new RegExp(`^${CONNECTOR_BUILDER_PATH}/edit/(\\d+)$`))
  if (edit) {
    return { view: 'connector-builder-wizard', connectorVersionId: Number(edit[1]) }
  }
  const detail = path.match(new RegExp(`^${CONNECTOR_BUILDER_PATH}/(\\d+)$`))
  if (detail) {
    return { view: 'connector-builder-detail', connectorVersionId: Number(detail[1]) }
  }
  if (path === BASE || path === `${BASE}/`) {
    return { view: 'dashboard', connectorVersionId: null }
  }
  const tail = path.replace(`${BASE}/`, '')
  const known: SuperAdminView[] = [
    'dashboard', 'tenants', 'tenant-create', 'tenant-detail', 'licenses', 'license-create', 'connector-library',
    'connector-config', 'execution-detail',
    'unified-apis', 'workflow-templates', 'mapping-templates', 'modules', 'executions',
    'monitoring', 'api-explorer', 'documentation', 'users', 'audit-logs', 'settings',
  ]
  if (known.includes(tail as SuperAdminView)) {
    return { view: tail as SuperAdminView, connectorVersionId: null }
  }
  return { view: 'dashboard', connectorVersionId: null }
}