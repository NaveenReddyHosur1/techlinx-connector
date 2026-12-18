export type ConnectorStatus = 'Draft' | 'Testing' | 'Published' | 'Deprecated'

export type AtsConnectorVersion = {
  id: number
  connector_id: number
  ats_name: string
  ats_code: string
  logo_url: string | null
  vendor_name: string | null
  category: string
  version: string
  status: ConnectorStatus
  protocols: string[]
  auth_type: string | null
  operations_count: number
  assigned_customers: number
  config: ConnectorConfig
  release_notes: string | null
  created_by: string
  published_at: string | null
  created_at: string
  updated_at: string
}

export type ConnectorConfig = {
  general: Record<string, unknown>
  protocols: { selected: string[]; settings: Record<string, Record<string, unknown>> }
  authentication: {
    method: string | null
    settings: Record<string, unknown>
    credentialFields: CredentialField[]
  }
  connection: ConnectionConfig
  operations: { groups: OperationGroup[] }
  schemas: { byOperation: Record<string, unknown> }
  mapping: { entity: string; rules: MappingRule[]; sampleSource: Record<string, unknown> }
  testing: { lastResults: unknown[] }
  review: Record<string, unknown>
}

export type CredentialField = {
  id: string
  label: string
  key: string
  type: string
  placeholder?: string
  description?: string
  defaultValue?: string
  required: boolean
  sensitive: boolean
  validationRules?: string
  order: number
}

export type ConnectionConfig = {
  baseUrlTemplate: string
  apiVersion: string
  contentType: string
  acceptHeader: string
  requestTimeoutMs: number
  rateLimitPerMinute: number
  maxRetries: number
  retryIntervalMs: number
  sslVerification: boolean
  headers: { name: string; value: string; required: boolean }[]
  parameters: {
    name: string
    key: string
    dataType: string
    defaultValue?: string
    required: boolean
    description?: string
  }[]
}

export type OperationGroup = {
  id: string
  name: string
  code: string
  description?: string
  order: number
  operations: ApiOperation[]
}

export type ApiOperation = {
  id: string
  name: string
  code: string
  description?: string
  groupCode: string
  protocol: string
  httpMethod: string
  endpointPath: string
  authRequired: boolean
  active: boolean
  params?: unknown
  headers?: unknown
  body?: unknown
  response?: unknown
  pagination?: unknown
  errors?: unknown
}

export type MappingRule = {
  id: string
  sourcePath: string
  targetField: string
  transform: string
  config?: Record<string, unknown>
}

export type AtsSummary = {
  total: number
  published: number
  draft: number
  deprecated: number
}