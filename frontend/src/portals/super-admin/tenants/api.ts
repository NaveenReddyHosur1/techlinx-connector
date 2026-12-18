import { api } from '../../../api'

const prefix = '/tenants'

export type TenantRecord = {
  id: number
  company_id: string
  company_name: string
  logo_url: string | null
  company_category: string
  ats_version_id: number
  ats_name: string
  ats_code: string
  admin_full_name: string
  admin_email: string
  admin_employee_id: string
  is_active: boolean
  publish_target: 'dev_team' | 'tenant_env' | null
  published_at: string | null
  created_at: string
}

export type TenantCreateBody = {
  company_name: string
  logo_url?: string | null
  company_category: string
  ats_version_id: number
  admin_full_name: string
  admin_email: string
  admin_employee_id: string
}

export const tenantsApi = {
  list: (publishTarget?: 'dev_team' | 'tenant_env') => {
    const q = publishTarget ? `?publish_target=${publishTarget}` : ''
    return api<TenantRecord[]>(`${prefix}${q}`)
  },
  nextId: () => api<{ company_id: string }>(`${prefix}/next-id`),
  create: (body: TenantCreateBody) =>
    api<TenantRecord>(prefix, { method: 'POST', body: JSON.stringify(body) }),
  publish: (companyId: string, target: 'dev_team' | 'tenant_env') =>
    api<TenantRecord>(`${prefix}/${encodeURIComponent(companyId)}/publish`, {
      method: 'POST',
      body: JSON.stringify({ target }),
    }),
  setActive: (companyId: string, is_active: boolean) =>
    api<TenantRecord>(`${prefix}/${encodeURIComponent(companyId)}/active`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active }),
    }),
  remove: (companyId: string) =>
    api<void>(`${prefix}/${encodeURIComponent(companyId)}`, { method: 'DELETE' }),
}