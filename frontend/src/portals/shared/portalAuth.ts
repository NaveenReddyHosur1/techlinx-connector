import { useState } from 'react'

export const AUTH_KEYS = {
  superAdmin: 'tlx_auth_super_admin',
  tenantAdmin: 'tlx_auth_tenant_admin',
  connectorAdmin: 'tlx_auth_connector_admin',
} as const

export function usePortalAuth(authKey: string) {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(authKey) === '1')
  return {
    authed,
    signIn: () => {
      sessionStorage.setItem(authKey, '1')
      setAuthed(true)
    },
    signOut: () => {
      sessionStorage.removeItem(authKey)
      setAuthed(false)
    },
  }
}

function normId(raw: string) {
  return raw.trim().toLowerCase()
}

export const portalCredentials = {
  superAdmin: {
    userIds: ['@techlinx', 'techlinx'],
    password: 'Techlinx@123',
    validate(userId: string, password: string) {
      return this.userIds.includes(normId(userId)) && password.trim() === this.password
    },
  },
  tenantAdmin: {
    userIds: ['tenant.admin@acme.com', 'tenant@acme.com'],
    password: 'Tenant@123',
    validate(userId: string, password: string) {
      return this.userIds.includes(normId(userId)) && password.trim() === this.password
    },
  },
  connectorAdmin: {
    userIds: ['developer@techlinx.com', 'dev@techlinx.com'],
    password: 'Connector@123',
    validate(userId: string, password: string) {
      return this.userIds.includes(normId(userId)) && password.trim() === this.password
    },
  },
}