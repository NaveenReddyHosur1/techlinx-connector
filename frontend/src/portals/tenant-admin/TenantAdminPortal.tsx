import WorkspaceShell from '../workspace/WorkspaceShell'
import { AUTH_KEYS, usePortalAuth } from '../shared/portalAuth'
import { usePortalLoginGate } from '../shared/usePortalLoginGate'
import { PORTAL_PATHS } from '../routing'
import TenantAdminLogin from './TenantAdminLogin'
import { TENANT_ADMIN_LOGIN_PATH } from './navigation'

export default function TenantAdminPortal({ onBack }: { onBack: () => void }) {
  const { authed, signIn, signOut } = usePortalAuth(AUTH_KEYS.tenantAdmin)
  const { handleSignIn, handleSignOut } = usePortalLoginGate(
    authed,
    PORTAL_PATHS['tenant-admin'],
    TENANT_ADMIN_LOGIN_PATH,
  )

  if (!authed) {
    return <TenantAdminLogin onSuccess={() => handleSignIn(signIn)} onBack={onBack} />
  }

  return <WorkspaceShell variant="tenant-admin" onSignOut={() => handleSignOut(signOut)} />
}