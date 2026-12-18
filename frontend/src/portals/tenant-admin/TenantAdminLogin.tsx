import PortalLoginLayout from '../shared/PortalLoginLayout'
import { portalCredentials } from '../shared/portalAuth'

const creds = portalCredentials.tenantAdmin

type Props = { onSuccess: () => void; onBack: () => void }

export default function TenantAdminLogin({ onSuccess, onBack }: Props) {
  return (
    <PortalLoginLayout
      onSuccess={onSuccess}
      onBack={onBack}
      config={{
        portalLabel: 'CUSTOMER · TENANT ADMIN',
        theme: 'tenant',
        heroTitle: <>Welcome,<br />Customer Admin <span aria-hidden="true">🏢</span></>,
        heroText:
          'Run your organization’s integrations — connections, workflows, users, and monitoring in your dedicated workspace.',
        lead: (
          <>
            <b>Customer portal</b> · For tenant administrators at subscribing companies (prototype).
          </>
        ),
        defaultUserId: 'tenant.admin@acme.com',
        defaultPassword: creds.password,
        userPlaceholder: 'tenant.admin@acme.com',
        validate: (u, p) => creds.validate(u, p),
        invalidMessage: 'Invalid credentials. Use tenant.admin@acme.com / Tenant@123',
        demoHint: <>Prototype · <b>tenant.admin@acme.com</b> · <b>Tenant@123</b></>,
      }}
    />
  )
}