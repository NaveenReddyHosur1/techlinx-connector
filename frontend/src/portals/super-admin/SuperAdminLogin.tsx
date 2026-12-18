import PortalLoginLayout from '../shared/PortalLoginLayout'
import { portalCredentials } from '../shared/portalAuth'

const creds = portalCredentials.superAdmin

type Props = { onSuccess: () => void; onBack: () => void }

export default function SuperAdminLogin({ onSuccess, onBack }: Props) {
  return (
    <PortalLoginLayout
      onSuccess={onSuccess}
      onBack={onBack}
      config={{
        portalLabel: 'SUPER ADMIN PORTAL',
        theme: 'super',
        heroTitle: <>Hello, Super<br />Admin! <span aria-hidden="true">👋</span></>,
        heroText: 'Operate across all tenants and platform settings from one master console.',
        lead: <><b>Super Admin</b> · Platform master user ID. Full cross-tenant visibility (prototype).</>,
        defaultUserId: '@Techlinx',
        defaultPassword: creds.password,
        userPlaceholder: '@Techlinx',
        validate: (u, p) => creds.validate(u, p),
        invalidMessage: 'Invalid credentials. Use @Techlinx / Techlinx@123',
        demoHint: <>Prototype · <b>@Techlinx</b> · <b>Techlinx@123</b></>,
      }}
    />
  )
}