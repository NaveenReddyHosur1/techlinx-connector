export type SuperAdminView =
  | 'dashboard'
  | 'tenants'
  | 'tenant-create'
  | 'tenant-detail'
  | 'licenses'
  | 'license-create'
  | 'connector-library'
  | 'connector-config'
  | 'connector-builder'
  | 'connector-builder-wizard'
  | 'connector-builder-detail'
  | 'unified-apis'
  | 'workflow-templates'
  | 'mapping-templates'
  | 'modules'
  | 'executions'
  | 'execution-detail'
  | 'monitoring'
  | 'api-explorer'
  | 'documentation'
  | 'users'
  | 'audit-logs'
  | 'settings'

export type TenantPublishTarget = 'dev_team' | 'tenant_env'

export type Tenant = {
  id: string
  company: string
  industry: string
  admin: string
  email: string
  employeeId: string
  created: string
  status: 'Active' | 'Inactive'
  logoUrl?: string | null
  atsName?: string
  atsCode?: string
  atsVersionId?: number
  publishTarget?: TenantPublishTarget | null
  publishLabel?: string
  publishedAt?: string | null
}

export type License = {
  id: string
  tenant: string
  name: string
  type: string
  activation: string
  expiry: string
  maxUsers: string
  maxConnections: string
  maxWorkflows: string
  maxExecutions: string
  deployment: string
  status: 'Active' | 'Suspended' | 'Expiring' | 'Revoked'
}

export type ConnectorMaster = {
  id: string
  name: string
  category: string
  protocols: string[]
  auth: string[]
  version: string
  operations: number
  customers: number
  status: 'Published' | 'Draft' | 'Testing' | 'Deprecated'
  code: string
}