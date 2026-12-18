import { AUTH_KEYS, usePortalAuth } from '../shared/portalAuth'
import { usePortalLoginGate } from '../shared/usePortalLoginGate'
import { PORTAL_PATHS } from '../routing'
import SuperAdminLogin from './SuperAdminLogin'
import SuperAdminApp from './SuperAdminApp'
import { SUPER_ADMIN_LOGIN_PATH } from './navigation'

export default function SuperAdminPortal({ onBack }: { onBack: () => void }) {
  const { authed, signIn, signOut } = usePortalAuth(AUTH_KEYS.superAdmin)
  const { handleSignIn, handleSignOut } = usePortalLoginGate(
    authed,
    PORTAL_PATHS['super-admin'],
    SUPER_ADMIN_LOGIN_PATH,
  )

  if (!authed) {
    return <SuperAdminLogin onSuccess={() => handleSignIn(signIn)} onBack={onBack} />
  }

  return <SuperAdminApp onSignOut={() => handleSignOut(signOut)} />
}