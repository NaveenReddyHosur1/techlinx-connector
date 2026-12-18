import '../super-admin/super-admin.css'
import '../super-admin/connector-builder/connector-builder.css'
import { useCallback, useEffect, useState } from 'react'
import { mapTenantRecord } from '../super-admin/tenants/mapTenant'
import { tenantsApi } from '../super-admin/tenants/api'
import { PUBLISH_TECHLINX_DEV_LABEL } from '../super-admin/tenants/constants'
import type { Tenant } from '../super-admin/types'

type Props = {
  portalLabel: string
  publishTarget: 'dev_team' | 'tenant_env'
  hostnameHint: string
  /** When false, only the table/panel body (for Super Admin–style page headers). */
  showPanelHead?: boolean
}

export default function PublishedTenantsPanel({
  portalLabel,
  publishTarget,
  hostnameHint,
  showPanelHead = true,
}: Props) {
  const [items, setItems] = useState<Tenant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const rows = await tenantsApi.list(publishTarget)
      setItems(rows.map(mapTenantRecord))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load tenants')
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [publishTarget])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const onFocus = () => { void load() }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [load])

  const publishHint =
    publishTarget === 'dev_team'
      ? `Publish → ${PUBLISH_TECHLINX_DEV_LABEL}`
      : 'Publish to Tenant ENV'

  return (
    <section className="sa-panel sa-data-directory sa-tenant-directory">
      {showPanelHead ? (
        <div className="sa-panel-head">
          <div>
            <h3>{portalLabel}</h3>
            <p>
              Tenant records published to <b>{hostnameHint}</b> from Super Admin ({publishHint})
            </p>
          </div>
        </div>
      ) : null}
      {loading && <p className="sa-muted">Loading published tenants…</p>}
      {error && <p className="sa-tenant-form-error">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <p className="sa-muted">
          No tenants here yet. In Super Admin → Tenants, choose <b>{publishHint}</b>, then refresh this page.
        </p>
      )}
      {items.length > 0 && (
        <div className="sa-table-wrap">
          <table className="sa-table sa-data-table sa-tenant-table">
            <thead>
              <tr>
                <th>COMPANY ID</th>
                <th>COMPANY</th>
                <th>ATS</th>
                <th>CATEGORY</th>
                <th>ADMINISTRATOR</th>
                <th>EMAIL</th>
                <th>EMPLOYEE ID</th>
                <th>CREATED</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {items.map(t => (
                <tr key={t.id}>
                  <td><b>{t.id}</b></td>
                  <td>
                    <span className="cb-table-ats-name sa-tenant-company-cell">
                      {t.logoUrl ? <img src={t.logoUrl} alt="" className="cb-table-ats-logo" /> : null}
                      <span className="sa-tenant-company-name">{t.company}</span>
                    </span>
                  </td>
                  <td className="sa-tenant-cell-ats">
                    <span className="sa-tenant-ats-name">{t.atsName ?? '—'}</span>
                    {t.atsCode ? <small className="sa-tenant-table-sub">{t.atsCode}</small> : null}
                  </td>
                  <td className="sa-tenant-cell-muted">{t.industry}</td>
                  <td className="sa-tenant-cell-muted">{t.admin}</td>
                  <td className="sa-tenant-cell-email" title={t.email}>{t.email}</td>
                  <td className="sa-tenant-cell-muted">{t.employeeId}</td>
                  <td className="sa-tenant-cell-muted">{t.created}</td>
                  <td className="sa-tenant-cell-muted">{t.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}