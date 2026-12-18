import { useEffect, useState } from 'react'
import { normalizePath } from '../routing'

export function usePortalLoginGate(authed: boolean, basePath: string, loginPath: string) {
  const homePath = basePath
  const [, setPath] = useState(() => normalizePath(window.location.pathname))

  useEffect(() => {
    const sync = () => setPath(normalizePath(window.location.pathname))
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  useEffect(() => {
    const current = normalizePath(window.location.pathname)
    if (authed && current === loginPath) {
      window.history.replaceState({}, '', homePath)
      setPath(homePath)
      return
    }
    if (!authed && current.startsWith(basePath) && current !== loginPath) {
      window.history.replaceState({}, '', loginPath)
      setPath(loginPath)
    }
  }, [authed, basePath, loginPath, homePath])

  const handleSignIn = (signIn: () => void) => {
    signIn()
    window.history.pushState({}, '', homePath)
    setPath(homePath)
  }

  const handleSignOut = (signOut: () => void) => {
    signOut()
    window.history.pushState({}, '', loginPath)
    setPath(loginPath)
  }

  return { handleSignIn, handleSignOut }
}