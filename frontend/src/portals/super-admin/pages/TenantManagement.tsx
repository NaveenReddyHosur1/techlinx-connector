import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Plus, Search, Trash2 } from 'lucide-react'
import { ConfirmDialog, GhostBtn, PrimaryBtn, StatusPill } from '../components/AdminUi'
import { connectorBuilderApi } from '../connector-builder/api'
import type { AtsConnectorVersion } from '../connector-builder/types'
import { COMPANY_CATEGORIES, PUBLISH_TECHLINX_DEV_LABEL, TECHLINX_DEV_PORTAL_HOST } from '../tenants/constants'
import PublishMenu from '../tenants/PublishMenu'
import { tenantsApi } from '../tenants/api'
import type { Tenant, TenantPublishTarget } from '../types'

function ActiveToggle({
  active,
  disabled,
  onChange,
}: {
  active: boolean
  disabled?: boolean
  onChange: (active: boolean) => void
}) {
  return (
    <label className={`sa-tenant-toggle ${disabled ? 'is-disabled' : ''}`}>
      <input
        type="checkbox"
        checked={active}
        disabled={disabled}
        onChange={e => onChange(e.target.checked)}
      />
      <span className="sa-tenant-toggle-track" aria-hidden="true" />
      <span className="sa-tenant-toggle-text">{active ? 'Active' : 'Inactive'}</span>
    </label>
  )
}

export function TenantsPage({
  tenants,
  loading,
  onCreate,
  onView,
  onToggleActive,
  onPublish,
}: {
  tenants: Tenant[]
  loading?: boolean
  onCreate: () => void
  onView: (tenant: Tenant) => void
  onToggleActive: (id: string, active: boolean) => void
  onPublish: (id: string, target: TenantPublishTarget) => Promise<void>
}) {
  const [q, setQ] = useState('')

  const rows = useMemo(
    () =>
      tenants.filter(t =>
        `${t.company} ${t.id} ${t.admin} ${t.email} ${t.atsName ?? ''}`.toLowerCase().includes(q.toLowerCase()),
      ),
    [tenants, q],
  )

  return (
    <div className="sa-tenant-page">
      <div className="sa-tenant-list-head">
        <div>
          <span className="sa-eyebrow">CUSTOMERS</span>
          <h2 className="sa-tenant-list-title">Customer tenants</h2>
          <p className="sa-tenant-list-desc">
            {tenants.length} organization{tenants.length === 1 ? '' : 's'} · Saved in database · Publish to{' '}
            <b>{PUBLISH_TECHLINX_DEV_LABEL}</b> ({TECHLINX_DEV_PORTAL_HOST})
          </p>
        </div>
        <PrimaryBtn onClick={onCreate}>+ Onboard customer</PrimaryBtn>
      </div>

      <div className="sa-filter sa-tenant-filter">
        <Search size={16} />
        <input
          placeholder="Search by company, ID, admin, ATS, or email..."
          value={q}
          onChange={e => setQ(e.target.value)}
        />
      </div>

      <section className="sa-panel sa-data-directory sa-tenant-directory">
        <div className="sa-table-wrap">
          {loading && <p className="sa-muted sa-tenant-empty">Loading tenants…</p>}
          {!loading && (
            <table className="sa-table sa-data-table sa-tenant-table">
              <TenantTableHead />
              <tbody>
                {rows.map(t => (
                  <TenantTableRow
                    key={t.id}
                    tenant={t}
                    onView={onView}
                    onToggleActive={onToggleActive}
                    onPublish={onPublish}
                  />
                ))}
              </tbody>
            </table>
          )}
          {!loading && rows.length === 0 && (
            <p className="sa-muted sa-tenant-empty">No tenants yet. Use <b>Onboard customer</b> to add one.</p>
          )}
        </div>
      </section>
    </div>
  )
}

function TenantTableColGroup({ detail }: { detail?: boolean }) {
  return (
    <colgroup>
      <col className="sa-tenant-col-id" />
      <col className="sa-tenant-col-company" />
      <col className="sa-tenant-col-ats" />
      <col className="sa-tenant-col-category" />
      <col className="sa-tenant-col-admin" />
      <col className="sa-tenant-col-email" />
      {detail ? <col className="sa-tenant-col-employee" /> : null}
      <col className="sa-tenant-col-created" />
      <col className="sa-tenant-col-published" />
      <col className="sa-tenant-col-status" />
      <col className="sa-tenant-col-access" />
      <col className="sa-tenant-col-actions" />
    </colgroup>
  )
}

function TenantTableHead({ detail }: { detail?: boolean }) {
  return (
    <>
      <TenantTableColGroup detail={detail} />
      <thead>
      <tr>
        <th>COMPANY ID</th>
        <th>COMPANY</th>
        <th>ATS</th>
        <th>CATEGORY</th>
        <th>ADMINISTRATOR</th>
        <th>EMAIL</th>
        {detail ? <th>EMPLOYEE ID</th> : null}
        <th>CREATED</th>
        <th>ENV</th>
        <th>STATUS</th>
        <th>ACCESS</th>
        <th>ACTIONS</th>
      </tr>
    </thead>
    </>
  )
}

function TenantTableRow({
  tenant,
  onView,
  onToggleActive,
  onPublish,
  onDelete,
  detail,
}: {
  tenant: Tenant
  onView?: (tenant: Tenant) => void
  onToggleActive: (id: string, active: boolean) => void
  onPublish: (id: string, target: TenantPublishTarget) => Promise<void>
  onDelete?: () => void
  detail?: boolean
}) {
  return (
    <tr>
      <td><b>{tenant.id}</b></td>
      <td>
        <span className="cb-table-ats-name sa-tenant-company-cell">
          {tenant.logoUrl ? <img src={tenant.logoUrl} alt="" className="cb-table-ats-logo" /> : null}
          <span className="sa-tenant-company-name">{tenant.company}</span>
        </span>
      </td>
      <td className="sa-tenant-cell-ats">
        <span className="sa-tenant-ats-name">{tenant.atsName ?? '—'}</span>
        {tenant.atsCode ? <small className="sa-tenant-table-sub">{tenant.atsCode}</small> : null}
      </td>
      <td className="sa-tenant-cell-muted">{tenant.industry}</td>
      <td className="sa-tenant-cell-muted">{tenant.admin}</td>
      <td className="sa-tenant-cell-email" title={tenant.email}>{tenant.email}</td>
      {detail ? <td>{tenant.employeeId}</td> : null}
      <td className="sa-tenant-cell-muted">{tenant.created}</td>
      <td><span className="sa-tenant-published">{tenant.publishLabel ?? 'Not published'}</span></td>
      <td><StatusPill status={tenant.status} /></td>
      <td>
        <ActiveToggle
          active={tenant.status === 'Active'}
          onChange={checked => onToggleActive(tenant.id, checked)}
        />
      </td>
      <td className="sa-tenant-col-actions-cell">
        <div className="cb-table-actions sa-tenant-row-actions">
          {onView ? <GhostBtn onClick={() => onView(tenant)}>View</GhostBtn> : null}
          <PublishMenu
            current={tenant.publishTarget}
            onPublish={target => onPublish(tenant.id, target)}
          />
          {onDelete ? (
            <button type="button" className="sa-tenant-delete" onClick={onDelete}>
              <Trash2 size={15} />
              Delete
            </button>
          ) : null}
        </div>
      </td>
    </tr>
  )
}

export function TenantDetailPage({
  tenant,
  onBack,
  onToggleActive,
  onDelete,
  onPublish,
}: {
  tenant: Tenant
  onBack: () => void
  onToggleActive: (id: string, active: boolean) => void
  onDelete: (id: string) => void
  onPublish: (id: string, target: TenantPublishTarget) => Promise<void>
}) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  const runDelete = () => {
    onDelete(tenant.id)
    setConfirmDelete(false)
    onBack()
  }

  return (
    <div className="sa-tenant-page">
      <button type="button" className="sa-tenant-back" onClick={onBack}>← Back to customer tenants</button>

      <div className="sa-tenant-list-head">
        <div>
          <span className="sa-eyebrow">VIEW TENANT</span>
          <h2 className="sa-tenant-list-title">Tenant information</h2>
          <p className="sa-tenant-list-desc">
            {tenant.company} · {tenant.id}
          </p>
        </div>
      </div>

      <section className="sa-panel sa-data-directory sa-tenant-directory">
        <div className="sa-table-wrap">
          <table className="sa-table sa-data-table sa-tenant-table">
            <TenantTableHead detail />
            <tbody>
              <TenantTableRow
                tenant={tenant}
                detail
                onToggleActive={onToggleActive}
                onPublish={onPublish}
                onDelete={() => setConfirmDelete(true)}
              />
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmDialog
        open={confirmDelete}
        danger
        title="Delete tenant?"
        message={(
          <>
            This will remove <b>{tenant.company}</b> ({tenant.id}) from the database. This cannot be undone.
          </>
        )}
        confirmLabel="Delete tenant"
        cancelLabel="Keep tenant"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={runDelete}
      />
    </div>
  )
}

function FormField({
  label,
  required,
  children,
  className,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
  className?: string
}) {
  return (
    <label className={`cb-field ${className ?? ''}`.trim()}>
      <span>{label}{required ? <em>*</em> : null}</span>
      {children}
    </label>
  )
}

export function TenantCreatePage({
  onCancel,
  onSaved,
}: {
  onCancel: () => void
  onSaved: () => void
}) {
  const [companyId, setCompanyId] = useState('TXL-…')
  const [companyName, setCompanyName] = useState('')
  const [logoUrl, setLogoUrl] = useState<string | undefined>()
  const [category, setCategory] = useState<string>(COMPANY_CATEGORIES[0])
  const [atsVersionId, setAtsVersionId] = useState<number | ''>('')
  const [atsOptions, setAtsOptions] = useState<AtsConnectorVersion[]>([])
  const [adminName, setAdminName] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [next, ats] = await Promise.all([
          tenantsApi.nextId(),
          connectorBuilderApi.list({ sort: 'ats_name', order: 'asc', page: 1, page_size: 100 }),
        ])
        if (cancelled) return
        setCompanyId(next.company_id)
        const items = Array.isArray(ats?.items) ? ats.items : []
        setAtsOptions(items)
        if (items.length) setAtsVersionId(items[0].id)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load form data')
      }
    })()
    return () => { cancelled = true }
  }, [])

  const onLogoFile = (file: File | undefined) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setLogoUrl(String(reader.result))
    reader.readAsDataURL(file)
  }

  const save = async () => {
    const name = companyName.trim()
    if (!name) {
      setError('Enter company name')
      return
    }
    if (atsVersionId === '') {
      setError('Select an ATS from Connector Builder')
      return
    }
    if (!adminName.trim() || !adminEmail.trim() || !employeeId.trim()) {
      setError('Complete all administrator fields')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await tenantsApi.create({
        company_name: name,
        logo_url: logoUrl,
        company_category: category,
        ats_version_id: Number(atsVersionId),
        admin_full_name: adminName.trim(),
        admin_email: adminEmail.trim(),
        admin_employee_id: employeeId.trim(),
      })
      onSaved()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const selectedAts = atsOptions.find(a => a.id === atsVersionId)

  return (
    <div className="sa-tenant-page cb-module sa-tenant-create-page">
      <button type="button" className="sa-tenant-back" onClick={onCancel}>← Back to customer tenants</button>

      <span className="sa-eyebrow">ONBOARD CUSTOMER</span>
      <h2 className="sa-tenant-list-title">Create tenant</h2>
      <p className="sa-tenant-list-desc sa-tenant-create-intro">
        Register the company, link an ATS from Connector Builder, and assign the primary administrator.
      </p>

      <section className="sa-panel sa-tenant-create-panel">
        <div className="cb-step-general">
          <div className="cb-form-sheet">

              {error && <p className="sa-tenant-form-error sa-tenant-create-error">{error}</p>}

              {atsOptions.length === 0 && (
                <div className="cb-info-banner sa-tenant-create-banner">
                  <p>No ATS connectors in the database. Add one under <b>Connector Builder → Add ATS</b>, then return here.</p>
                </div>
              )}

              <div className="cb-status-strip sa-tenant-id-strip">
                <span className="sa-muted">Company ID (auto-generated)</span>
                <b>{companyId}</b>
              </div>

              <section className="cb-form-section cb-form-section-identity sa-tenant-create-body">
                <div className="cb-form-grid-with-logo sa-tenant-create-main-grid">
                  <div className="cb-logo-upload sa-tenant-create-logo-col">
                    <span className="cb-form-section-title">Logo</span>
                    <label className="cb-logo-drop" title="Upload company logo">
                      {logoUrl
                        ? <img src={logoUrl} alt="" className="cb-logo-preview-lg" />
                        : <span className="cb-logo-drop-placeholder"><Plus size={20} strokeWidth={2} /><br />Upload</span>}
                      <input
                        type="file"
                        accept="image/*"
                        className="cb-logo-input"
                        onChange={e => onLogoFile(e.target.files?.[0])}
                      />
                    </label>
                    {logoUrl && (
                      <button type="button" className="cb-link" onClick={() => setLogoUrl(undefined)}>Remove</button>
                    )}
                  </div>

                  <div className="sa-tenant-create-details-col">
                    <h4 className="cb-form-section-title">Company profile</h4>
                    <div className="cb-form-grid cb-form-grid-wide">
                      <FormField label="Company name" required>
                        <input
                          value={companyName}
                          onChange={e => setCompanyName(e.target.value)}
                          placeholder="Acme Corp"
                        />
                      </FormField>
                      <FormField label="Company category" required>
                        <select value={category} onChange={e => setCategory(e.target.value)}>
                          {COMPANY_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </FormField>
                      <FormField label="ATS (Connector Builder)" required className="cb-field-span">
                        <select
                          value={atsVersionId}
                          disabled={atsOptions.length === 0}
                          onChange={e => setAtsVersionId(e.target.value ? Number(e.target.value) : '')}
                        >
                          {atsOptions.length === 0 && <option value="">—</option>}
                          {atsOptions.map(a => (
                            <option key={a.id} value={a.id}>{a.ats_name} ({a.ats_code})</option>
                          ))}
                        </select>
                        {selectedAts && (
                          <small className="sa-muted sa-tenant-ats-hint">
                            Linked connector · v{selectedAts.version} · {selectedAts.status}
                          </small>
                        )}
                      </FormField>
                    </div>

                    <h4 className="cb-form-section-title sa-tenant-admin-heading">Company administrator</h4>
                    <div className="cb-form-grid cb-form-grid-wide sa-tenant-admin-grid">
                      <FormField label="Full name" required>
                        <input
                          value={adminName}
                          onChange={e => setAdminName(e.target.value)}
                          placeholder="Ananya Rao"
                        />
                      </FormField>
                      <FormField label="Email" required>
                        <input
                          type="email"
                          value={adminEmail}
                          onChange={e => setAdminEmail(e.target.value)}
                          placeholder="admin@company.com"
                        />
                      </FormField>
                      <FormField label="Employee ID" required>
                        <input
                          value={employeeId}
                          onChange={e => setEmployeeId(e.target.value)}
                          placeholder="EMP-10042"
                        />
                      </FormField>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>

        <div className="sa-tenant-create-footer">
          <GhostBtn onClick={onCancel}>Cancel</GhostBtn>
          <PrimaryBtn onClick={() => !saving && void save()}>
            {saving ? 'Saving…' : 'Save tenant'}
          </PrimaryBtn>
        </div>
      </section>
    </div>
  )
}