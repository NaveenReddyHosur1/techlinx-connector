import PortalLoginLayout from '../shared/PortalLoginLayout'
import { portalCredentials } from '../shared/portalAuth'

const creds = portalCredentials.connectorAdmin

type Props = { onSuccess: () => void; onBack: () => void }

export default function ConnectorAdminLogin({ onSuccess, onBack }: Props) {
  return (
    <PortalLoginLayout
      onSuccess={onSuccess}
      onBack={onBack}
      config={{
        portalLabel: 'CONNECTOR ADMIN · TECHLINX',
        theme: 'connector',
        heroTitle: <>Hello, Connector<br />Developer! <span aria-hidden="true">⚙️</span></>,
        heroText:
          'Design, test, and publish connectors in the master library — schemas, mappings, and lifecycle for the platform.',
        lead: (
          <>
            <b>Connector Admin</b> · Internal Techlinx developers only. Build and certify integrations (prototype).
          </>
        ),
        defaultUserId: 'developer@techlinx.com',
        defaultPassword: creds.password,
        userPlaceholder: 'developer@techlinx.com',
        validate: (u, p) => creds.validate(u, p),
        invalidMessage: 'Invalid credentials. Use developer@techlinx.com / Connector@123',
        demoHint: (
          <>
            Prototype · <b>developer@techlinx.com</b> · <b>Connector@123</b>
          </>
        ),
      }}
    />
  )
}