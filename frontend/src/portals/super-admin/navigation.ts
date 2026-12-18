import type { LucideIcon } from 'lucide-react'
import {
  Activity, BookOpen, Boxes, Braces, Building2, ClipboardList, FileKey, LayoutDashboard,
  Library, Map, Monitor, Plug2, Settings, Terminal, Users, Workflow,
} from 'lucide-react'
import type { SuperAdminView } from './types'

export type NavItem = { id: SuperAdminView; label: string; group: string; icon: LucideIcon }

export const SUPER_ADMIN_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', group: 'HOME', icon: LayoutDashboard },
  { id: 'tenants', label: 'Tenant management', group: 'CUSTOMERS', icon: Building2 },
  { id: 'licenses', label: 'License management', group: 'CUSTOMERS', icon: FileKey },
  { id: 'connector-library', label: 'Master connector library', group: 'CONNECTORS', icon: Library },
  { id: 'unified-apis', label: 'Unified APIs', group: 'INTEGRATION', icon: Braces },
  { id: 'workflow-templates', label: 'Workflow templates', group: 'INTEGRATION', icon: Workflow },
  { id: 'mapping-templates', label: 'Mapping templates', group: 'INTEGRATION', icon: Map },
  { id: 'connector-builder', label: 'Connector Builder', group: 'BUILD', icon: Plug2 },
  { id: 'modules', label: 'Module registry', group: 'PLATFORM', icon: Boxes },
  { id: 'executions', label: 'Executions & logs', group: 'PLATFORM', icon: Activity },
  { id: 'monitoring', label: 'Platform monitoring', group: 'PLATFORM', icon: Monitor },
  { id: 'api-explorer', label: 'API explorer', group: 'DEVELOPERS', icon: Terminal },
  { id: 'documentation', label: 'Documentation', group: 'DEVELOPERS', icon: BookOpen },
  { id: 'users', label: 'Users & roles', group: 'ADMINISTRATION', icon: Users },
  { id: 'audit-logs', label: 'Audit logs', group: 'ADMINISTRATION', icon: ClipboardList },
  { id: 'settings', label: 'Settings', group: 'ADMINISTRATION', icon: Settings },
]

export const NAV_GROUPS = [...new Set(SUPER_ADMIN_NAV.map(n => n.group))]

export const SUPER_ADMIN_LOGIN_PATH = '/super-admin/login'
export const SUPER_ADMIN_HOME_PATH = '/super-admin'