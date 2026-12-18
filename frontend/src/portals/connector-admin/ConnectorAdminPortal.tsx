import { AUTH_KEYS, usePortalAuth } from '../shared/portalAuth'
import { usePortalLoginGate } from '../shared/usePortalLoginGate'
import ConnectorAdminLogin from './ConnectorAdminLogin'
import ConnectorAdminApp from './ConnectorAdminApp'
import { CONNECTOR_ADMIN_LOGIN_PATH } from './navigation'
import { connectorAdminPath } from './paths'

export default function ConnectorAdminPortal({ onBack }: { onBack: () => void }) {
  const { authed, signIn, signOut } = usePortalAuth(AUTH_KEYS.connectorAdmin)
  const homePath = connectorAdminPath('dashboard')
  const { handleSignIn, handleSignOut } = usePortalLoginGate(
    authed,
    homePath,
    CONNECTOR_ADMIN_LOGIN_PATH,
  )

  if (!authed) {
    return <ConnectorAdminLogin onSuccess={() => handleSignIn(signIn)} onBack={onBack} />
  }

  return <ConnectorAdminApp onSignOut={() => handleSignOut(signOut)} />
}