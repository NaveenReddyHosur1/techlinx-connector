import { useEffect, useState } from 'react'
import { PORTAL_PATHS, portalFromHostname, portalUrls, resolvePortal, type PortalId } from './portals/routing'
import WorkspaceShell from './portals/workspace/WorkspaceShell'
import SuperAdminPortal from './portals/super-admin/SuperAdminPortal'
import TenantAdminPortal from './portals/tenant-admin/TenantAdminPortal'
import ConnectorAdminPortal from './portals/connector-admin/ConnectorAdminPortal'

function goWorkspaceHome(setPortal: (p: PortalId) => void) {
  const onDedicatedHost = portalFromHostname(window.location.hostname)
  if (onDedicatedHost && onDedicatedHost !== 'workspace') {
    window.location.assign(portalUrls().workspace)
    return
  }
  window.history.pushState({}, '', PORTAL_PATHS.workspace)
  setPortal('workspace')
}

export default function App() {
  const [portal, setPortal] = useState<PortalId>(() => resolvePortal())

  useEffect(() => {
    const sync = () => setPortal(resolvePortal())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const onBack = () => goWorkspaceHome(setPortal)

  switch (portal) {
    case 'super-admin':
      return <SuperAdminPortal onBack={onBack} />
    case 'tenant-admin':
      return <TenantAdminPortal onBack={onBack} />
    case 'connector-admin':
      return <ConnectorAdminPortal onBack={onBack} />
    default:
      return <WorkspaceShell variant="workspace" />
  }
}