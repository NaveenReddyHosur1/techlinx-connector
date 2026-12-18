import type { ConnectorMaster, License, Tenant } from '../types'

export const DASHBOARD_METRICS = {
  totalCustomers: 48,
  activeCustomers: 41,
  activeLicenses: 39,
  expiringLicenses: 6,
  publishedConnectors: 14,
  totalWorkflows: 186,
  todayExecutions: 2847,
  successRate: '98.4%',
  avgResponseMs: '1.18s',
}

/** Legacy demo rows — Super Admin tenant list uses the API (`/tenants`). */
export const TENANTS: Tenant[] = []

export const LICENSES: License[] = [
  { id: 'LIC-9001', tenant: 'Acme Corp', name: 'Enterprise Plus', type: 'Enterprise', activation: '01 Jan 2025', expiry: '31 Dec 2026', maxUsers: 'Unlimited', maxConnections: '50', maxWorkflows: '200', maxExecutions: 'Unlimited', deployment: 'SaaS', status: 'Active' },
  { id: 'LIC-9012', tenant: 'Globex HR', name: 'Growth', type: 'Growth', activation: '15 Jul 2025', expiry: '14 Jul 2026', maxUsers: '25', maxConnections: '15', maxWorkflows: '40', maxExecutions: '100k/mo', deployment: 'Customer hosted', status: 'Expiring' },
  { id: 'LIC-9020', tenant: 'Northwind Talent', name: 'Starter', type: 'Starter', activation: '05 Nov 2025', expiry: '04 May 2026', maxUsers: '10', maxConnections: '5', maxWorkflows: '10', maxExecutions: '25k/mo', deployment: 'SaaS', status: 'Active' },
]


export const CONNECTORS: ConnectorMaster[] = [
  { id: 'c1', code: 'workday', name: 'Workday', category: 'HRMS', protocols: ['REST', 'SOAP'], auth: ['OAuth 2.0', 'Basic'], version: 'v38.2', operations: 42, customers: 18, status: 'Published' },
  { id: 'c2', code: 'sap-sf', name: 'SAP SuccessFactors', category: 'HRMS', protocols: ['REST', 'OData'], auth: ['OAuth 2.0'], version: 'v2.1', operations: 36, customers: 12, status: 'Published' },
  { id: 'c3', code: 'oracle-hcm', name: 'Oracle HCM', category: 'HRMS', protocols: ['REST'], auth: ['Basic', 'Bearer'], version: 'v1.4', operations: 28, customers: 7, status: 'Testing' },
  { id: 'c4', code: 'phenom', name: 'Phenom', category: 'Recruitment CRM', protocols: ['REST'], auth: ['API Key', 'OAuth 2.0'], version: 'v3.0', operations: 31, customers: 22, status: 'Published' },
  { id: 'c5', code: 'greenhouse', name: 'Greenhouse', category: 'ATS', protocols: ['REST'], auth: ['API Key'], version: 'v1.2', operations: 19, customers: 9, status: 'Published' },
  { id: 'c6', code: 'icims', name: 'iCIMS', category: 'ATS', protocols: ['REST'], auth: ['API Key'], version: 'v2.0', operations: 24, customers: 11, status: 'Draft' },
  { id: 'c7', code: 'salesforce', name: 'Salesforce', category: 'CRM', protocols: ['REST'], auth: ['OAuth 2.0'], version: 'v58', operations: 45, customers: 15, status: 'Published' },
  { id: 'c8', code: 'custom-rest', name: 'Custom REST API', category: 'Custom API', protocols: ['REST'], auth: ['Bearer', 'API Key', 'None'], version: 'v1.0', operations: 0, customers: 6, status: 'Published' },
  { id: 'c9', code: 'custom-soap', name: 'Custom SOAP API', category: 'Custom API', protocols: ['SOAP'], auth: ['Basic'], version: 'v1.0', operations: 0, customers: 2, status: 'Draft' },
  { id: 'c10', code: 'sftp', name: 'SFTP', category: 'File Transfer', protocols: ['SFTP'], auth: ['SSH Key'], version: 'v1.1', operations: 4, customers: 8, status: 'Published' },
  { id: 'c11', code: 'graphql', name: 'GraphQL', category: 'Custom API', protocols: ['GraphQL'], auth: ['Bearer'], version: 'v1.0', operations: 8, customers: 3, status: 'Testing' },
  { id: 'c12', code: 'webhooks', name: 'Webhooks', category: 'Custom API', protocols: ['Webhooks'], auth: ['Custom Headers'], version: 'v1.2', operations: 6, customers: 14, status: 'Published' },
]

export const LICENSE_MODULES = [
  'Dashboard', 'Connector Hub', 'Connections', 'Workflow Studio', 'Unified APIs',
  'Data Mapping', 'Execution History', 'Monitoring', 'AI Assistant', 'API Explorer',
  'User Management', 'Audit Logs',
]

export const UNIFIED_API_CATEGORIES = ['Jobs', 'Candidates', 'Applications', 'Employees', 'Departments', 'Locations']

export const WORKFLOW_TEMPLATES = [
  'Workday to Phenom — Job Synchronization',
  'SAP SuccessFactors to Phenom — Job Synchronization',
  'Phenom to Workday — Candidate Application',
  'Phenom to SuccessFactors — Candidate Synchronization',
  'Oracle HCM to Career Portal — Job Synchronization',
]

export const PLATFORM_ROLES = [
  'Super Admin', 'Platform Admin', 'Integration Developer', 'Support Engineer', 'QA Engineer', 'Read-only User',
]

export const PERMISSION_ACTIONS = ['View', 'Create', 'Edit', 'Delete', 'Configure', 'Publish', 'Execute', 'Manage Access']