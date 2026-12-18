import { useEffect, useState } from 'react'
import { connectorBuilderApi } from '../connector-builder/api'
import ReactFlow, { Background, Controls, MiniMap, type Edge, type Node } from 'reactflow'
import {
  CONNECTORS, LICENSE_MODULES, LICENSES, PERMISSION_ACTIONS,
  PLATFORM_ROLES, UNIFIED_API_CATEGORIES, WORKFLOW_TEMPLATES,
} from '../mock/data'
import { DataTable, GhostBtn, PageHeader, Panel, PrimaryBtn, StatusPill } from '../components/AdminUi'
import type { SuperAdminView } from '../types'
import { Filter, Play, Search } from 'lucide-react'

type Nav = (v: SuperAdminView) => void

export function LicensesPage({ onCreate }: { onCreate: () => void }) {
  return (
    <>
      <PageHeader eyebrow="PHASE 5" title="License management" desc="Manual license control — no billing or payments in this prototype." action={<PrimaryBtn onClick={onCreate}>+ Create license</PrimaryBtn>} />
      <Panel title="Licenses" subtitle="Numeric limits or unlimited access">
        <DataTable
          headers={['License ID', 'Tenant', 'Name', 'Type', 'Activation', 'Expiry', 'Users', 'Connections', 'Workflows', 'Executions', 'Deployment', 'Status', 'Actions']}
          rows={LICENSES.map(l => [
            l.id, l.tenant, l.name, l.type, l.activation, l.expiry, l.maxUsers, l.maxConnections, l.maxWorkflows, l.maxExecutions, l.deployment,
            <StatusPill status={l.status} />, <GhostBtn>Modify</GhostBtn>,
          ])}
        />
      </Panel>
    </>
  )
}

export function LicenseCreatePage({ onCancel }: { onCancel: () => void }) {
  const [published, setPublished] = useState<{ ats_name: string; ats_code: string; version: string; version_id: number }[]>([])
  useEffect(() => {
    connectorBuilderApi.publishedForLicenses().then(setPublished).catch(() => setPublished([]))
  }, [])
  return (
    <>
      <PageHeader eyebrow="CREATE LICENSE" title="New license" desc="Module, connector and environment entitlements." action={<GhostBtn onClick={onCancel}>Cancel</GhostBtn>} />
      <Panel title="License details"><FormGrid fields={['License ID (auto)', 'Customer tenant', 'License name', 'License type', 'Activation date', 'Expiry date', 'Maximum users', 'Maximum connections', 'Maximum workflows', 'Maximum executions', 'Deployment type', 'License status']} /></Panel>
      <Panel title="Module access"><div className="sa-chips">{LICENSE_MODULES.map(m => <span key={m} className="sa-chip on">{m}</span>)}</div></Panel>
      <Panel title="Connector access" subtitle="Published ATS connectors from Connector Builder">
        {published.length === 0
          ? <p className="sa-muted">No published ATS connectors yet. Publish from Connector Builder first.</p>
          : (
            <div className="sa-chips">
              {published.map(c => (
                <span key={c.version_id} className="sa-chip on" title={`Version ID ${c.version_id}`}>
                  {c.ats_name} ({c.ats_code}) v{c.version}
                </span>
              ))}
            </div>
          )}
      </Panel>
      <Panel title="Environment access"><div className="sa-chips"><span className="sa-chip on">Development</span><span className="sa-chip on">Testing</span><span className="sa-chip">Production</span></div></Panel>
      <motionLicenseActions onCancel={onCancel} />
    </>
  )
}

function motionLicenseActions({ onCancel }: { onCancel: () => void }) {
  return (
    <div className="sa-form-actions">
      <GhostBtn onClick={onCancel}>Save draft</GhostBtn>
      <PrimaryBtn onClick={onCancel}>Create license (demo)</PrimaryBtn>
    </div>
  )
}

export function ConnectorLibraryPage({ onConfigure, grid }: { onConfigure: (id: string) => void; grid: boolean }) {
  const [q, setQ] = useState('')
  const list = CONNECTORS.filter(c => c.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <PageHeader eyebrow="PHASE 7" title="Master connector library" desc="Configure once, reuse across tenants." action={<PrimaryBtn onClick={() => onConfigure('new')}>+ New connector</PrimaryBtn>} />
      <div className="sa-filter-row">
        <div className="sa-filter"><Search size={16} /><input placeholder="Search connectors..." value={q} onChange={e => setQ(e.target.value)} /></div>
        <GhostBtn><Filter size={14} /> Filters</GhostBtn>
        <span className="sa-muted">{grid ? 'Grid view' : 'Table view'} · prototype</span>
      </div>
      {grid ? (
        <div className="sa-connector-grid">
          {list.map(c => (
            <article key={c.id} className="sa-connector-card">
              <motionConnHeader code={c.code} name={c.name} status={c.status} />
              <p>{c.category} · {c.protocols.join(', ')}</p>
              <small>{c.operations} operations · {c.customers} customers · v{c.version}</small>
              <PrimaryBtn onClick={() => onConfigure(c.id)}>Configure</PrimaryBtn>
            </article>
          ))}
        </div>
      ) : (
        <DataTable
          headers={['Connector', 'Category', 'Protocols', 'Auth', 'Version', 'Ops', 'Customers', 'Status', 'Actions']}
          rows={list.map(c => [
            c.name, c.category, c.protocols.join(', '), c.auth.join(', '), c.version, String(c.operations), String(c.customers),
            <StatusPill status={c.status} />, <GhostBtn onClick={() => onConfigure(c.id)}>Configure</GhostBtn>,
          ])}
        />
      )}
    </>
  )
}

function motionConnHeader({ code, name, status }: { code: string; name: string; status: string }) {
  return (
    <div className="sa-conn-top">
      <motionLogo code={code} /><div><b>{name}</b><StatusPill status={status} /></div>
    </div>
  )
}

function motionLogo({ code }: { code: string }) {
  return <div className="sa-logo-badge">{code.slice(0, 2).toUpperCase()}</div>
}

const CONFIG_TABS = ['General', 'Authentication', 'Endpoints', 'Operations', 'Data mapping', 'Test', 'Version history'] as const

export function ConnectorConfigPage({ connectorId, onBack }: { connectorId: string; onBack: () => void }) {
  const [tab, setTab] = useState<(typeof CONFIG_TABS)[number]>('General')
  const c = CONNECTORS.find(x => x.id === connectorId) ?? CONNECTORS[0]
  return (
    <>
      <PageHeader eyebrow="PHASE 8" title={c.name} desc={`Connector configuration · Draft → Testing → Published · ${connectorId}`} action={<GhostBtn onClick={onBack}>← Library</GhostBtn>} />
      <div className="sa-tabs">{CONFIG_TABS.map(t => <button key={t} type="button" className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
      <Panel title={tab} subtitle="Mock vendor operations until API documentation is available">
        {tab === 'General' && <FormGrid fields={['Connector name', 'Connector code', 'Connector logo', 'Category', 'Description', 'Vendor', 'Documentation URL', 'Version', 'Status']} />}
        {tab === 'Authentication' && <FormGrid fields={['Method (API Key / OAuth 2.0 / Bearer / …)', 'Dynamic credential fields', 'SSH key (SFTP)']} />}
        {tab === 'Endpoints' && <FormGrid fields={['Base URL template', 'API version', 'Protocol', 'Timeout', 'Headers', 'Content type', 'Rate limit']} />}
        {tab === 'Operations' && (
          <DataTable
            headers={['Group', 'Operation', 'Method', 'Path', 'Retries']}
            rows={[['Job Management', 'List positions', 'GET', '/positions', '3'], ['Candidate Management', 'Create candidate', 'POST', '/candidates', '3']]}
          />
        )}
        {tab === 'Data mapping' && <p className="sa-muted">Visual mapping: source ↔ destination fields, transforms, validation (prototype UI next iteration).</p>}
        {tab === 'Test' && (
          <div className="sa-test-box">
            <GhostBtn><Play size={14} /> Test operation (mock)</GhostBtn>
            <pre className="sa-code">{`// Response preview\n{ "status": 200, "durationMs": 412, "body": { "ok": true } }`}</pre>
          </div>
        )}
        {tab === 'Version history' && (
          <DataTable headers={['Version', 'Published', 'By', 'Status', 'Notes']} rows={[['v38.2', '10 Jan 2026', '@Techlinx', 'Published', 'Job ops update']]} />
        )}
      </Panel>
    </>
  )
}

export function UnifiedApisPage() {
  return (
    <>
      <PageHeader eyebrow="PHASE 9" title="Unified APIs" desc="Standardized operations across ATS / HRMS providers." />
      <motionApiCats />
      <Panel title="Standard endpoints (mock)" subtitle="Map connector operations to canonical schemas">
        <DataTable
          headers={['Method', 'Path', 'Description']}
          rows={[
            ['GET', '/api/v1/jobs', 'List jobs'], ['GET', '/api/v1/jobs/:id', 'Job by ID'],
            ['GET', '/api/v1/candidates', 'List candidates'], ['POST', '/api/v1/candidates', 'Create candidate'],
            ['POST', '/api/v1/applications', 'Create application'], ['GET', '/api/v1/applications/:id', 'Application by ID'],
          ]}
        />
      </Panel>
    </>
  )
}

function motionApiCats() {
  return (
    <div className="sa-chips sa-mb">
      {UNIFIED_API_CATEGORIES.map(c => <span key={c} className="sa-chip on">{c}</span>)}
    </div>
  )
}

const flowNodes: Node[] = [
  { id: '1', position: { x: 20, y: 80 }, data: { label: 'Schedule trigger' }, type: 'input', style: nodeStyle('#edf3ff') },
  { id: '2', position: { x: 220, y: 80 }, data: { label: 'Workday · Fetch jobs' }, style: nodeStyle('#f5f0ff') },
  { id: '3', position: { x: 440, y: 80 }, data: { label: 'Transform' }, style: nodeStyle('#fff6e8') },
  { id: '4', position: { x: 660, y: 80 }, data: { label: 'Phenom · Upsert' }, type: 'output', style: nodeStyle('#ecfbf4') },
]
const flowEdges: Edge[] = [
  { id: 'e1', source: '1', target: '2', animated: true },
  { id: 'e2', source: '2', target: '3', animated: true },
  { id: 'e3', source: '3', target: '4', animated: true },
]

function nodeStyle(bg: string) {
  return { background: bg, border: '1px solid #c5d4ea', borderRadius: 12, padding: 12, width: 160, fontWeight: 700 }
}

export function WorkflowTemplatesPage() {
  return (
    <>
      <PageHeader eyebrow="PHASE 10" title="Workflow templates" desc="Reusable integration templates assignable to tenants." action={<PrimaryBtn>+ Create template</PrimaryBtn>} />
      <ul className="sa-list sa-mb">{WORKFLOW_TEMPLATES.map(w => <li key={w}><b>{w}</b><StatusPill status="Published" /></li>)}</ul>
      <Panel title="Visual workflow builder" subtitle="React Flow · drag-and-drop (prototype)">
        <div className="sa-flow"><ReactFlow nodes={flowNodes} edges={flowEdges} fitView onNodesChange={() => {}} onEdgesChange={() => {}}><Background gap={18} /><MiniMap /><Controls /></ReactFlow></div>
        <div className="sa-inline-actions"><GhostBtn>Save draft</GhostBtn><GhostBtn>Simulate</GhostBtn><PrimaryBtn>Publish template</PrimaryBtn></div>
      </Panel>
    </>
  )
}

export function MappingTemplatesPage() {
  return (
    <>
      <PageHeader eyebrow="PHASE 11" title="Mapping templates" desc="Workday → Phenom field mappings with transforms." />
      <div className="sa-mapping">
        <Panel title="Source · Workday"><FormGrid fields={['Job_Code', 'Title', 'Location_ID']} /></Panel>
        <Panel title="Destination · Phenom"><FormGrid fields={['jobCode', 'jobTitle', 'locationRef']} /></Panel>
      </div>
      <PrimaryBtn>Preview transformed JSON (mock)</PrimaryBtn>
    </>
  )
}

export function ModulesPage() {
  return (
    <>
      <PageHeader eyebrow="PHASE 12" title="Module registry" desc="Product modules assigned through licenses." action={<PrimaryBtn>+ Create module</PrimaryBtn>} />
      <DataTable
        headers={['Module', 'Code', 'Menu label', 'Order', 'Status', 'Dependencies']}
        rows={LICENSE_MODULES.map((m, i) => [m, m.replace(/\s/g, '_').toUpperCase(), m, String(i + 1), <StatusPill status="Active" />, '—'])}
      />
    </>
  )
}

export function ExecutionsPage({ onOpen }: { onOpen: () => void }) {
  return (
    <>
      <PageHeader eyebrow="PHASE 13" title="Executions & logs" desc="Cross-tenant execution monitoring (simulated)." />
      <DataTable
        headers={['Execution ID', 'Customer', 'Workflow', 'Source', 'Destination', 'Trigger', 'Started', 'Duration', 'Records', 'Status', 'Actions']}
        rows={[[
          'EXE-9021', 'Acme Corp', 'Workday → Phenom jobs', 'Workday', 'Phenom', 'Schedule', 'Today 09:12', '1.4s', '128',
          <StatusPill status="Success" />, <GhostBtn onClick={onOpen}>Details</GhostBtn>,
        ]]}
      />
    </>
  )
}

export function ExecutionDetailPage({ onBack }: { onBack: () => void }) {
  return (
    <>
      <PageHeader eyebrow="EXE-9021" title="Execution details" desc="Node timeline, payloads, retries (masked)." action={<GhostBtn onClick={onBack}>← Back</GhostBtn>} />
      <Panel title="Summary"><DataTable headers={['Field', 'Value']} rows={[['Status', 'Success'], ['Records', '128'], ['Duration', '1.4s']]} /></Panel>
      <Panel title="Request / response preview"><pre className="sa-code">{`{ "request": { "***": "masked" }, "response": { "processed": 128 } }`}</pre></Panel>
      <PrimaryBtn>Simulate retry (failed runs only)</PrimaryBtn>
    </>
  )
}

export function MonitoringPage() {
  return (
    <>
      <PageHeader eyebrow="PHASE 14" title="Platform monitoring" desc="Health, queues, alerts — mock telemetry." />
      <motionMonitorGrid />
      <Panel title="Customer-wise integration health"><DataTable headers={['Tenant', 'Health', 'Failed (24h)']} rows={[['Acme Corp', 'Good', '2'], ['Globex HR', 'Good', '0']]} /></Panel>
    </>
  )
}

function motionMonitorGrid() {
  const vals = ['Operational', '99.2%', '1.18s', '98.4%', 'Healthy', '4/4', '3']
  const labels = ['Platform health', 'Connector availability', 'API response', 'Success rate', 'Queue', 'Workers', 'Alerts']
  return (
    <div className="sa-metric-grid">
      {labels.map((label, i) => (
        <motionMetricStub key={label} label={label} val={vals[i]!} />
      ))}
    </div>
  )
}

function motionMetricStub({ label, val }: { label: string; val: string }) {
  return (
    <div className="sa-metric"><span>{label}</span><strong>{val}</strong><small>Simulated</small></div>
  )
}

export function ApiExplorerPage() {
  const [out, setOut] = useState<string | null>(null)
  return (
    <>
      <PageHeader eyebrow="PHASE 15" title="API explorer" desc="Swagger-style testing with Techlinx branding." />
      <Panel title="Request builder">
        <FormGrid fields={['Connector', 'Operation', 'Method', 'Headers', 'Parameters', 'JSON body']} />
        <PrimaryBtn onClick={() => setOut(JSON.stringify({ status: 200, durationMs: 386, data: { id: 'job_2044' } }, null, 2))}><Play size={14} /> Simulate request</PrimaryBtn>
        {out && <pre className="sa-code">{out}</pre>}
      </Panel>
    </>
  )
}

export function UsersPage() {
  return (
    <>
      <PageHeader eyebrow="PHASE 16" title="Users & roles" desc="Internal Techlinx team access." action={<PrimaryBtn>+ Create user</PrimaryBtn>} />
      <DataTable headers={['User', 'Role', 'Status', 'Actions']} rows={[['@Techlinx', 'Super Admin', <StatusPill status="Active" />, 'Edit']]} />
      <Panel title="Permission matrix"><p className="sa-muted">Roles: {PLATFORM_ROLES.join(' · ')}</p>
        <DataTable headers={['Module', ...PERMISSION_ACTIONS.slice(0, 4)]} rows={[['Tenants', '✓', '✓', '✓', '—'], ['Connectors', '✓', '✓', '✓', '✓']]} />
      </Panel>
    </>
  )
}

export function AuditLogsPage() {
  return (
    <>
      <PageHeader eyebrow="PHASE 17" title="Audit logs" desc="Simulated administrative activity." />
      <DataTable
        headers={['Timestamp', 'Event', 'Actor', 'Resource']}
        rows={[
          ['2026-03-17 14:02', 'User login', '@Techlinx', 'Super admin'],
          ['2026-03-17 13:10', 'License assigned', '@Techlinx', 'LIC-9001'],
          ['2026-03-17 11:45', 'Connector published', '@Techlinx', 'Workday'],
        ]}
      />
    </>
  )
}

export function SettingsPage() {
  return (
    <>
      <PageHeader eyebrow="SETTINGS" title="Platform settings" desc="Branding, security, retention defaults." />
      <div className="sa-form-sections">
        {['General platform', 'Branding', 'Environment', 'Notifications', 'Security', 'Default execution', 'Retry configuration', 'Data retention'].map(s => (
          <Panel key={s} title={s}><FormGrid fields={[`${s} option A`, `${s} option B`]} /></Panel>
        ))}
      </div>
    </>
  )
}

function FormGrid({ fields }: { fields: string[] }) {
  return (
    <div className="sa-form-grid">
      {fields.map(f => (
        <label key={f}>{f}<input placeholder={f} /></label>
      ))}
    </div>
  )
}

export function dashboardNavTarget(label: string): SuperAdminView {
  const map: Record<string, SuperAdminView> = {
    tenants: 'tenants',
    'tenant-create': 'tenant-create',
    licenses: 'licenses',
    'license-create': 'license-create',
    'connector-library': 'connector-library',
    'connector-config': 'connector-config',
    'workflow-templates': 'workflow-templates',
    executions: 'executions',
    monitoring: 'monitoring',
    'audit-logs': 'audit-logs',
  }
  return map[label] ?? 'dashboard'
}