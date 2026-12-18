import type { LucideIcon } from 'lucide-react'
import { Building2, FileKey, LayoutDashboard, Plug2, Settings2, Wrench } from 'lucide-react'
import type { ConnectorAdminView } from './types'

export type ConnectorNavItem = {
  id: ConnectorAdminView
  label: string
  group: string
  icon: LucideIcon
}

export const CONNECTOR_ADMIN_NAV: ConnectorNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', group: 'HOME', icon: LayoutDashboard },
  { id: 'tenants', label: 'Tenants', group: 'CUSTOMERS', icon: Building2 },
  { id: 'connector-builder-config', label: 'Connector builder config', group: 'BUILD', icon: Settings2 },
  { id: 'builders', label: 'Builders', group: 'BUILD', icon: Plug2 },
  { id: 'admin-licences', label: 'Admin licences', group: 'ADMINISTRATION', icon: FileKey },
]

export const CONNECTOR_NAV_GROUPS = [...new Set(CONNECTOR_ADMIN_NAV.map(n => n.group))]

export const CONNECTOR_ADMIN_LOGIN_PATH = '/connector-admin/login'
export const CONNECTOR_ADMIN_HOME_PATH = '/connector-admin'