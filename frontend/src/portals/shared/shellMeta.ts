import type { PortalId } from '../routing'

export type ShellVariant = PortalId

type ShellMeta = {
  workspaceLabel: string
  workspacePlan: string
  profileName: string
  profileEmail: string
  avatar: string
  breadcrumbRoot: string
  greetingName: string
  secured: boolean
}

export const SHELL_META: Record<ShellVariant, ShellMeta> = {
  workspace: {
    workspaceLabel: 'Techlinx Workspace',
    workspacePlan: 'Enterprise plan',
    profileName: 'Admin User',
    profileEmail: 'admin@techlinx.com',
    avatar: 'AD',
    breadcrumbRoot: 'Workspace',
    greetingName: 'Admin',
    secured: false,
  },
  'super-admin': {
    workspaceLabel: 'Super Admin',
    workspacePlan: 'Platform console',
    profileName: 'Super Admin',
    profileEmail: '@Techlinx',
    avatar: 'SA',
    breadcrumbRoot: 'Super admin',
    greetingName: 'Super Admin',
    secured: true,
  },
  'tenant-admin': {
    workspaceLabel: 'Acme Corp Tenant',
    workspacePlan: 'Customer tenant administration',
    profileName: 'Tenant Admin',
    profileEmail: 'tenant.admin@acme.com',
    avatar: 'TA',
    breadcrumbRoot: 'Customer admin',
    greetingName: 'Tenant Admin',
    secured: true,
  },
  'connector-admin': {
    workspaceLabel: 'Connector Studio',
    workspacePlan: 'Techlinx developer',
    profileName: 'Connector Developer',
    profileEmail: 'developer@techlinx.com',
    avatar: 'CD',
    breadcrumbRoot: 'Connector admin',
    greetingName: 'Developer',
    secured: true,
  },
}