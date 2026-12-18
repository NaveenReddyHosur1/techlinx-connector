import PublishedTenantsPanel from '../../shared/PublishedTenantsPanel'
import {
  PUBLISH_TECHLINX_DEV_LABEL,
  TECHLINX_DEV_PORTAL_HOST,
} from '../../super-admin/tenants/constants'

export default function ConnectorTenantsPage() {
  return (
    <div className="sa-tenant-page">
      <div className="sa-tenant-list-head">
        <div>
          <span className="sa-eyebrow">CUSTOMERS</span>
          <h2 className="sa-tenant-list-title">Tenants</h2>
          <p className="sa-tenant-list-desc">
            Organizations published to <b>{PUBLISH_TECHLINX_DEV_LABEL}</b> ({TECHLINX_DEV_PORTAL_HOST}) from Super Admin
          </p>
        </div>
      </div>
      <PublishedTenantsPanel
        portalLabel="Published tenants"
        publishTarget="dev_team"
        hostnameHint={TECHLINX_DEV_PORTAL_HOST}
        showPanelHead={false}
      />
    </div>
  )
}