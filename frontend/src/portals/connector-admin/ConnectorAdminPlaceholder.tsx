import PublishedTenantsPanel from '../shared/PublishedTenantsPanel'
import { PUBLISH_TECHLINX_DEV_LABEL, TECHLINX_DEV_PORTAL_HOST } from '../super-admin/tenants/constants'

type Props = { onSignOut: () => void }

export default function ConnectorAdminPlaceholder({ onSignOut }: Props) {
  return (
    <div className="portal-next-shell sa-theme-connector sa-published-portal">
      <div className="sa-published-portal-inner">
        <article className="portal-next-card sa-published-intro">
          <span className="sa-portal-tag">CONNECTOR ADMIN · TECHLINX</span>
          <h1>Techlinx Dev</h1>
          <p>
            Customer tenants published as <b>{PUBLISH_TECHLINX_DEV_LABEL}</b> from Super Admin appear below
            for connector setup and certification.
          </p>
          <div className="portal-next-actions">
            <button type="button" className="primary" onClick={onSignOut}>
              Sign out
            </button>
          </div>
        </article>

        <PublishedTenantsPanel
          portalLabel="Published tenants"
          publishTarget="dev_team"
          hostnameHint={TECHLINX_DEV_PORTAL_HOST}
        />
      </div>
    </div>
  )
}