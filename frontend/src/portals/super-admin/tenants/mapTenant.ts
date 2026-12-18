import type { Tenant } from '../types'
import type { TenantRecord } from './api'
import { PUBLISH_TECHLINX_DEV_LABEL } from './constants'

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return iso
  }
}

export function mapTenantRecord(r: TenantRecord): Tenant {
  let publishLabel = 'Not published'
  if (r.publish_target === 'dev_team') publishLabel = PUBLISH_TECHLINX_DEV_LABEL
  if (r.publish_target === 'tenant_env') publishLabel = 'tenant.localhost:5173'

  return {
    id: r.company_id,
    company: r.company_name,
    industry: r.company_category,
    admin: r.admin_full_name,
    email: r.admin_email,
    employeeId: r.admin_employee_id,
    created: formatDate(r.created_at),
    status: r.is_active ? 'Active' : 'Inactive',
    logoUrl: r.logo_url,
    atsName: r.ats_name,
    atsCode: r.ats_code,
    atsVersionId: r.ats_version_id,
    publishTarget: r.publish_target,
    publishLabel,
    publishedAt: r.published_at,
  }
}