export const ATS_PRESETS = [
  'Workday',
  'SAP SuccessFactors',
  'Oracle HCM',
  'iCIMS',
  'Greenhouse',
  'Lever',
  'Taleo',
  'SmartRecruiters',
  'Phenom',
  'Bullhorn',
  'Custom ATS',
] as const

export const PROTOCOL_OPTIONS = [
  { id: 'REST API', label: 'REST API', desc: 'HTTP JSON/XML resources' },
  { id: 'SOAP API', label: 'SOAP API', desc: 'WSDL-based services' },
  { id: 'OData', label: 'OData', desc: 'Open data protocol' },
  { id: 'GraphQL', label: 'GraphQL', desc: 'Single endpoint queries' },
  { id: 'SFTP', label: 'SFTP', desc: 'File-based exchange' },
  { id: 'Webhooks', label: 'Webhooks', desc: 'Inbound/outbound events' },
] as const

export const AUTH_METHODS = [
  'OAuth 2.0',
  'Basic Authentication',
  'API Key',
  'Bearer Token',
  'Certificate-based Authentication',
  'SSH Key Authentication',
  'Custom Authentication',
  'No Authentication',
] as const

export const WIZARD_STEPS = [
  'General Information',
  'Protocol Configuration',
  'Authentication Configuration',
  'Connection Configuration',
  'API Operations',
  'Schema Configuration',
  'Data Mapping',
  'Connector Testing',
  'Review & Publish',
] as const

export const WIZARD_STEP_SHORT = [
  'General',
  'Protocol',
  'Authentication',
  'Connection',
  'Operations',
  'Schema',
  'Mapping',
  'Testing',
  'Review',
] as const

export const WIZARD_STEP_HINTS = [
  'Name, code, logo, and vendor metadata for this ATS connector.',
  'Choose integration protocols and per-protocol endpoints.',
  'How customers authenticate when they connect this ATS.',
  'Base URL templates, timeouts, headers, and parameters.',
  'Group REST/SOAP operations your integration will call.',
  'Request/response shapes per operation (prototype editor).',
  'Map ATS fields to Techlinx canonical entities.',
  'Run simulated connection and operation tests.',
  'Validate, add release notes, and publish to licenses.',
] as const

export const DEFAULT_OPERATION_GROUPS = [
  { name: 'Job Management', code: 'JOBS' },
  { name: 'Candidate Management', code: 'CANDIDATES' },
  { name: 'Application Management', code: 'APPLICATIONS' },
  { name: 'Employee Management', code: 'EMPLOYEES' },
  { name: 'Location Management', code: 'LOCATIONS' },
  { name: 'Department Management', code: 'DEPARTMENTS' },
] as const

export const STANDARD_ENTITIES = ['Jobs', 'Candidates', 'Applications', 'Employees', 'Locations', 'Departments'] as const

export const STANDARD_JOB_FIELDS = [
  'Job ID', 'Job Title', 'Job Description', 'Job Location', 'Department',
  'Employment Type', 'Job Status', 'Posted Date', 'Updated Date', 'Application URL',
] as const

export const TRANSFORM_TYPES = [
  'Direct Mapping', 'Concatenate', 'Split', 'Replace', 'Date Format', 'Uppercase', 'Lowercase',
  'Default Value', 'Conditional Mapping', 'Lookup Mapping', 'Data Type Conversion', 'HTML Sanitization',
] as const

export { slugAtsCode } from './atsCode'