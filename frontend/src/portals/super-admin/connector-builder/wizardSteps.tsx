import { useMemo, useState, type ReactNode } from 'react'
import { GripVertical, Lock, Plus, Trash2 } from 'lucide-react'
import { GhostBtn, PrimaryBtn, StatusPill } from '../components/AdminUi'
import {
  AUTH_METHODS, ATS_PRESETS, PROTOCOL_OPTIONS,
  STANDARD_ENTITIES, STANDARD_JOB_FIELDS, TRANSFORM_TYPES, WIZARD_STEP_HINTS, WIZARD_STEPS, slugAtsCode,
} from './constants'
import type { AtsConnectorVersion, ConnectorConfig, CredentialField, OperationGroup } from './types'

function Field({ label, required, children, error, className }: { label: string; required?: boolean; children: ReactNode; error?: string; className?: string }) {
  return (
    <label className={`cb-field ${className ?? ''}`.trim()}>
      <span>{label}{required && <em>*</em>}</span>
      {children}
      {error && <small className="cb-field-error">{error}</small>}
    </label>
  )
}

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

// —— Step 1 ——
export function StepGeneral({
  config, onChange, codeError, onCheckCode,
}: {
  config: ConnectorConfig
  onChange: (patch: Partial<ConnectorConfig['general']>) => void
  codeError?: string
  onCheckCode: (code: string) => void
}) {
  const g = config.general
  const preset = String(g.atsPreset || g.atsName || '')
  const [customName, setCustomName] = useState(String(g.customAtsName || ''))
  const isCustom = preset === 'Custom ATS'

  const setPreset = (name: string) => {
    onChange({ atsPreset: name, atsName: name === 'Custom ATS' ? customName || '' : name })
    if (name !== 'Custom ATS') {
      const code = slugAtsCode(name)
      onChange({ atsPreset: name, atsName: name, atsCode: code })
      onCheckCode(code)
    }
  }

  const onLogoFile = (file: File | undefined) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => onChange({ logoUrl: String(reader.result) })
    reader.readAsDataURL(file)
  }

  return (
    <div className="cb-step-general">
      <div className="cb-form-sheet">
        <header className="cb-form-sheet-head">
          <span className="sa-eyebrow">NEW INTEGRATION</span>
          <h3 className="cb-section-title">{WIZARD_STEPS[0]}</h3>
          <p className="cb-step-hint">{WIZARD_STEP_HINTS[0]}</p>
        </header>

        <h4 className="cb-form-section-title">ATS identity</h4>
        <div className="cb-form-grid-with-logo">
          <div className="cb-logo-upload">
            <span className="cb-form-section-title">Logo</span>
            <label className="cb-logo-drop">
              {g.logoUrl
                ? <img src={String(g.logoUrl)} alt="ATS logo" className="cb-logo-preview-lg" />
                : <span className="cb-logo-drop-placeholder">Upload</span>}
              <input
                type="file"
                accept="image/*"
                className="cb-logo-input"
                onChange={e => onLogoFile(e.target.files?.[0])}
              />
            </label>
            {Boolean(g.logoUrl) && (
              <button type="button" className="cb-link" onClick={() => onChange({ logoUrl: undefined })}>Remove</button>
            )}
          </div>
          <div className="cb-form-grid cb-form-grid-wide">
            <Field label="ATS name" required>
              <input
                list="ats-presets"
                value={isCustom ? 'Custom ATS' : preset}
                onChange={e => {
                  const v = e.target.value
                  if (ATS_PRESETS.includes(v as typeof ATS_PRESETS[number])) setPreset(v)
                  else {
                    onChange({ atsPreset: v, atsName: v })
                    onCheckCode(slugAtsCode(v))
                  }
                }}
                placeholder="Workday"
              />
              <datalist id="ats-presets">{ATS_PRESETS.map(p => <option key={p} value={p} />)}</datalist>
            </Field>
            {isCustom ? (
              <Field label="Custom ATS name" required>
                <input
                  value={customName}
                  onChange={e => {
                    setCustomName(e.target.value)
                    onChange({ customAtsName: e.target.value, atsName: e.target.value, atsCode: slugAtsCode(e.target.value) })
                    onCheckCode(slugAtsCode(e.target.value))
                  }}
                />
              </Field>
            ) : (
              <Field label="ATS code" required error={codeError}>
                <input
                  value={String(g.atsCode || '')}
                  onChange={e => { onChange({ atsCode: e.target.value }); onCheckCode(e.target.value) }}
                  placeholder="WORKDAY"
                />
              </Field>
            )}
            {!isCustom && (
              <Field label="Category" required>
                <select value={String(g.category || 'ATS')} onChange={e => onChange({ category: e.target.value })}>
                  <option value="ATS">ATS</option>
                </select>
              </Field>
            )}
            {isCustom && (
              <Field label="ATS code" required error={codeError} className={isCustom ? 'cb-field-span' : undefined}>
                <input
                  value={String(g.atsCode || '')}
                  onChange={e => { onChange({ atsCode: e.target.value }); onCheckCode(e.target.value) }}
                  placeholder="WORKDAY"
                />
              </Field>
            )}
          </div>
        </div>

        <h4 className="cb-form-section-title">Vendor &amp; version</h4>
        <div className="cb-form-grid cb-form-grid-wide">
          <Field label="Vendor name" required><input value={String(g.vendorName || '')} onChange={e => onChange({ vendorName: e.target.value })} /></Field>
          <Field label="Connector version" required>
            <input value={String(g.connectorVersion || '')} placeholder="1.0.0" onChange={e => onChange({ connectorVersion: e.target.value })} />
          </Field>
        </div>

        <h4 className="cb-form-section-title">Endpoints</h4>
        <div className="cb-form-grid cb-form-grid-wide">
          <Field label="Official website"><input value={String(g.website || '')} onChange={e => onChange({ website: e.target.value })} placeholder="https://api.example.com" /></Field>
          <Field label="API documentation URL"><input value={String(g.apiDocsUrl || '')} onChange={e => onChange({ apiDocsUrl: e.target.value })} placeholder="https://…" /></Field>
          <Field label="Description" required className="cb-field-span">
            <textarea rows={4} value={String(g.description || '')} onChange={e => onChange({ description: e.target.value })} placeholder="Configure an application endpoint to use in workflows." />
          </Field>
        </div>

        <div className="cb-info-banner" role="note">
          <Lock size={18} strokeWidth={1.75} aria-hidden="true" />
          <p>Credentials are not collected in this UI prototype. Connect a secrets vault in the backend.</p>
        </div>

        <div className="cb-status-strip">
          <span className="sa-muted">Lifecycle status</span>
          <StatusPill status="Draft" />
        </div>
      </div>
    </div>
  )
}

// —— Step 2 ——
export function StepProtocol({ config, onChange }: { config: ConnectorConfig; onChange: (c: ConnectorConfig['protocols']) => void }) {
  const selected = config.protocols.selected || []
  const settings = config.protocols.settings || {}

  const toggle = (id: string) => {
    const next = selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]
    onChange({ selected: next, settings })
  }

  const setSetting = (protocol: string, key: string, value: string) => {
    onChange({
      selected,
      settings: { ...settings, [protocol]: { ...(settings[protocol] || {}), [key]: value } },
    })
  }

  return (
    <div>
      <div className="cb-protocol-grid">
        {PROTOCOL_OPTIONS.map(p => (
          <button
            key={p.id}
            type="button"
            className={`cb-protocol-card ${selected.includes(p.id) ? 'selected' : ''}`}
            onClick={() => toggle(p.id)}
          >
            <strong>{p.label}</strong>
            <span>{p.desc}</span>
          </button>
        ))}
      </div>
      {selected.map(protocol => (
        <section key={protocol} className="cb-subpanel">
          <h4>{protocol}</h4>
          <ProtocolFields protocol={protocol} values={settings[protocol] || {}} onSet={(k, v) => setSetting(protocol, k, v)} />
        </section>
      ))}
    </div>
  )
}

function ProtocolFields({ protocol, values, onSet }: { protocol: string; values: Record<string, unknown>; onSet: (k: string, v: string) => void }) {
  const v = (k: string, ph = '') => (
    <input value={String(values[k] ?? '')} placeholder={ph} onChange={e => onSet(k, e.target.value)} />
  )
  if (protocol === 'REST API') {
    return (
      <div className="cb-form-grid">
        <Field label="Base URL template" required>{v('baseUrl', 'https://{{base_url}}/api')}</Field>
        <Field label="API version">{v('apiVersion', 'v1')}</Field>
        <Field label="Content type">{v('contentType', 'application/json')}</Field>
        <Field label="Response format">{v('responseFormat', 'JSON')}</Field>
        <Field label="Request timeout (ms)">{v('timeout', '30000')}</Field>
      </div>
    )
  }
  if (protocol === 'SOAP API') {
    return (
      <div className="cb-form-grid">
        <Field label="WSDL URL" required>{v('wsdlUrl')}</Field>
        <Field label="SOAP version">{v('soapVersion', '1.2')}</Field>
        <Field label="Namespace">{v('namespace')}</Field>
        <Field label="SOAP action">{v('soapAction')}</Field>
        <Field label="Request timeout (ms)">{v('timeout', '60000')}</Field>
      </div>
    )
  }
  if (protocol === 'OData') {
    return (
      <div className="cb-form-grid">
        <Field label="Service root URL" required>{v('serviceRoot')}</Field>
        <Field label="OData version">{v('odataVersion', '4.0')}</Field>
        <Field label="Response format">{v('responseFormat', 'JSON')}</Field>
        <Field label="Metadata endpoint">{v('metadataEndpoint', '$metadata')}</Field>
      </div>
    )
  }
  if (protocol === 'GraphQL') {
    return (
      <div className="cb-form-grid">
        <Field label="GraphQL endpoint" required>{v('endpoint')}</Field>
        <Field label="Operation type">{v('operationType', 'query')}</Field>
        <Field label="Request headers (JSON)">{v('headers', '{}')}</Field>
      </div>
    )
  }
  if (protocol === 'SFTP') {
    return (
      <div className="cb-form-grid">
        <Field label="Host template" required>{v('host', 'sftp.{{tenant_id}}.example.com')}</Field>
        <Field label="Port">{v('port', '22')}</Field>
        <Field label="Directory">{v('directory', '/inbound')}</Field>
        <Field label="File formats">{v('formats', 'csv,json')}</Field>
      </div>
    )
  }
  if (protocol === 'Webhooks') {
    return (
      <div className="cb-form-grid">
        <Field label="Webhook direction">{v('direction', 'Inbound')}</Field>
        <Field label="HTTP method">{v('method', 'POST')}</Field>
        <Field label="Payload format">{v('payload', 'JSON')}</Field>
        <Field label="Signature validation">{v('signature', 'HMAC-SHA256')}</Field>
      </div>
    )
  }
  return null
}

// —— Step 3 ——
export function StepAuthentication({ config, onChange }: { config: ConnectorConfig; onChange: (a: ConnectorConfig['authentication']) => void }) {
  const auth = config.authentication
  const fields = auth.credentialFields || []

  const setMethod = (method: string) => onChange({ ...auth, method })

  const addField = () => {
    onChange({
      ...auth,
      credentialFields: [
        ...fields,
        {
          id: uid(), label: 'New field', key: `field_${fields.length + 1}`, type: 'Text',
          required: true, sensitive: false, order: fields.length,
        },
      ],
    })
  }

  const updateField = (id: string, patch: Partial<CredentialField>) => {
    onChange({
      ...auth,
      credentialFields: fields.map(f => (f.id === id ? { ...f, ...patch } : f)),
    })
  }

  const removeField = (id: string) => onChange({ ...auth, credentialFields: fields.filter(f => f.id !== id) })

  return (
    <div>
      <div className="cb-chips">
        {AUTH_METHODS.map(m => (
          <button key={m} type="button" className={auth.method === m ? 'selected' : ''} onClick={() => setMethod(m)}>{m}</button>
        ))}
      </div>
      {auth.method === 'OAuth 2.0' && (
        <div className="cb-form-grid">
          <Field label="Grant type"><input value={String(auth.settings.grantType || '')} placeholder="client_credentials" onChange={e => onChange({ ...auth, settings: { ...auth.settings, grantType: e.target.value } })} /></Field>
          <Field label="Token endpoint"><input value={String(auth.settings.tokenEndpoint || '')} onChange={e => onChange({ ...auth, settings: { ...auth.settings, tokenEndpoint: e.target.value } })} /></Field>
          <Field label="Authorization endpoint"><input value={String(auth.settings.authEndpoint || '')} onChange={e => onChange({ ...auth, settings: { ...auth.settings, authEndpoint: e.target.value } })} /></Field>
          <Field label="Scope"><input value={String(auth.settings.scope || '')} onChange={e => onChange({ ...auth, settings: { ...auth.settings, scope: e.target.value } })} /></Field>
        </div>
      )}
      <div className="cb-cred-builder">
        <div className="cb-cred-head">
          <h4>Credential fields (customer-facing)</h4>
          <GhostBtn onClick={addField}><Plus size={14} /> Add credential field</GhostBtn>
        </div>
        {fields.sort((a, b) => a.order - b.order).map(f => (
          <CredFieldRow key={f.id} f={f} updateField={updateField} removeField={removeField} />
        ))}
      </div>
      <section className="cb-preview-panel">
        <h4>Customer authentication preview</h4>
        <div className="cb-preview-form">
          {fields.map(f => (
            <label key={f.id}>
              {f.label}{f.required && ' *'}
              {f.type === 'Password' || f.sensitive
                ? <input type="password" placeholder={f.placeholder} disabled />
                : <input placeholder={f.placeholder} disabled />}
            </label>
          ))}
          {!fields.length && <p className="sa-muted">Add credential fields to preview the customer form.</p>}
        </div>
      </section>
    </div>
  )
}

function CredFieldRow({
  f, updateField, removeField,
}: {
  f: CredentialField
  updateField: (id: string, p: Partial<CredentialField>) => void
  removeField: (id: string) => void
}) {
  return (
    <div className="cb-cred-row">
      <GripVertical size={16} />
      <input value={f.label} onChange={e => updateField(f.id, { label: e.target.value })} placeholder="Label" />
      <input value={f.key} onChange={e => updateField(f.id, { key: e.target.value })} placeholder="Key" />
      <select value={f.type} onChange={e => updateField(f.id, { type: e.target.value })}>
        {['Text', 'Password', 'Number', 'URL', 'Dropdown', 'Textarea', 'Certificate', 'File'].map(t => <option key={t}>{t}</option>)}
      </select>
      <label><input type="checkbox" checked={f.required} onChange={e => updateField(f.id, { required: e.target.checked })} /> Required</label>
      <label><input type="checkbox" checked={f.sensitive} onChange={e => updateField(f.id, { sensitive: e.target.checked })} /> Sensitive</label>
      <button type="button" className="sa-icon-btn" onClick={() => removeField(f.id)}><Trash2 size={14} /></button>
    </div>
  )
}

// —— Step 4 ——
export function StepConnection({ config, onChange }: { config: ConnectorConfig; onChange: (c: ConnectorConfig['connection']) => void }) {
  const conn = config.connection
  const set = (patch: Partial<typeof conn>) => onChange({ ...conn, ...patch })

  return (
    <div>
      <div className="cb-form-grid">
        <Field label="Base URL template" required>
          <input value={conn.baseUrlTemplate} onChange={e => set({ baseUrlTemplate: e.target.value })} placeholder="https://{{base_url}}/api/{{api_version}}" />
        </Field>
        <Field label="API version"><input value={conn.apiVersion} onChange={e => set({ apiVersion: e.target.value })} /></Field>
        <Field label="Default content-type"><input value={conn.contentType} onChange={e => set({ contentType: e.target.value })} /></Field>
        <Field label="Default accept header"><input value={conn.acceptHeader} onChange={e => set({ acceptHeader: e.target.value })} /></Field>
        <Field label="Request timeout (ms)"><input type="number" value={conn.requestTimeoutMs} onChange={e => set({ requestTimeoutMs: Number(e.target.value) })} /></Field>
        <Field label="Rate limit / minute"><input type="number" value={conn.rateLimitPerMinute} onChange={e => set({ rateLimitPerMinute: Number(e.target.value) })} /></Field>
        <Field label="Max retry attempts"><input type="number" value={conn.maxRetries} onChange={e => set({ maxRetries: Number(e.target.value) })} /></Field>
        <Field label="Retry interval (ms)"><input type="number" value={conn.retryIntervalMs} onChange={e => set({ retryIntervalMs: Number(e.target.value) })} /></Field>
        <label className="cb-check"><input type="checkbox" checked={conn.sslVerification} onChange={e => set({ sslVerification: e.target.checked })} /> SSL verification</label>
      </div>
      <p className="sa-muted cb-vars">Supported placeholders: {'{{base_url}}'}, {'{{tenant_id}}'}, {'{{api_version}}'}, {'{{client_id}}'}, {'{{access_token}}'}</p>
      <HeaderTable headers={conn.headers} onChange={h => set({ headers: h })} />
      <ParameterTable parameters={conn.parameters} onChange={p => set({ parameters: p })} />
      <section className="cb-preview-panel">
        <h4>Customer connection preview</h4>
        <div className="cb-preview-form">
          {conn.parameters.map(p => (
            <label key={p.key}>
              {p.name}{p.required && ' *'}
              <input placeholder={p.description} disabled />
            </label>
          ))}
        </div>
      </section>
    </div>
  )
}

function HeaderTable({ headers, onChange }: { headers: { name: string; value: string; required: boolean }[]; onChange: (h: typeof headers) => void }) {
  return (
    <section className="cb-subpanel">
      <div className="cb-cred-head"><h4>Default headers</h4>
        <GhostBtn onClick={() => onChange([...headers, { name: '', value: '', required: false }])}><Plus size={14} /> Add header</GhostBtn>
      </div>
      <table className="sa-table sa-data-table">
        <thead><tr><th>Name</th><th>Value</th><th>Required</th><th /></tr></thead>
        <tbody>
          {headers.map((h, i) => (
            <tr key={i}>
              <td><input value={h.name} onChange={e => { const n = [...headers]; n[i] = { ...h, name: e.target.value }; onChange(n) }} /></td>
              <td><input value={h.value} onChange={e => { const n = [...headers]; n[i] = { ...h, value: e.target.value }; onChange(n) }} /></td>
              <td><input type="checkbox" checked={h.required} onChange={e => { const n = [...headers]; n[i] = { ...h, required: e.target.checked }; onChange(n) }} /></td>
              <td><button type="button" className="sa-icon-btn" onClick={() => onChange(headers.filter((_, j) => j !== i))}><Trash2 size={14} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function ParameterTable({ parameters, onChange }: { parameters: ConnectorConfig['connection']['parameters']; onChange: (p: typeof parameters) => void }) {
  return (
    <section className="cb-subpanel">
      <div className="cb-cred-head"><h4>Connection parameters</h4>
        <GhostBtn onClick={() => onChange([...parameters, { name: '', key: '', dataType: 'Text', required: true }])}><Plus size={14} /> Add connection parameter</GhostBtn>
      </div>
      <table className="sa-table sa-data-table">
        <thead><tr><th>Name</th><th>Key</th><th>Type</th><th>Default</th><th>Required</th><th>Description</th><th /></tr></thead>
        <tbody>
          {parameters.map((p, i) => (
            <tr key={i}>
              <td><input value={p.name} onChange={e => { const n = [...parameters]; n[i] = { ...p, name: e.target.value }; onChange(n) }} /></td>
              <td><input value={p.key} onChange={e => { const n = [...parameters]; n[i] = { ...p, key: e.target.value }; onChange(n) }} /></td>
              <td><input value={p.dataType} onChange={e => { const n = [...parameters]; n[i] = { ...p, dataType: e.target.value }; onChange(n) }} /></td>
              <td><input value={p.defaultValue || ''} onChange={e => { const n = [...parameters]; n[i] = { ...p, defaultValue: e.target.value }; onChange(n) }} /></td>
              <td><input type="checkbox" checked={p.required} onChange={e => { const n = [...parameters]; n[i] = { ...p, required: e.target.checked }; onChange(n) }} /></td>
              <td><input value={p.description || ''} onChange={e => { const n = [...parameters]; n[i] = { ...p, description: e.target.value }; onChange(n) }} /></td>
              <td><button type="button" className="sa-icon-btn" onClick={() => onChange(parameters.filter((_, j) => j !== i))}><Trash2 size={14} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

// —— Step 5 —— (condensed operations builder)
export function StepOperations({ config, onChange }: { config: ConnectorConfig; onChange: (o: ConnectorConfig['operations']) => void }) {
  const groups = config.operations.groups || []

  const setGroups = (next: OperationGroup[]) => onChange({ groups: next })

  const addGroup = () => {
    const n = groups.length
    setGroups([
      ...groups,
      {
        id: uid(),
        name: '',
        code: '',
        description: '',
        order: n,
        operations: [],
      },
    ])
  }

  const addOp = (groupId: string) => {
    setGroups(groups.map(g => g.id === groupId ? {
      ...g,
      operations: [...g.operations, {
        id: uid(), name: 'New operation', code: `OP_${g.operations.length + 1}`, groupCode: g.code,
        protocol: 'REST API', httpMethod: 'GET', endpointPath: '/', authRequired: true, active: true,
      }],
    } : g))
  }

  return (
    <div>
      <div className="cb-cred-head">
        <p className="sa-muted">Define operation groups and API operations supported by this ATS.</p>
        <GhostBtn onClick={addGroup}><Plus size={14} /> Add operation group</GhostBtn>
      </div>
      {!groups.length && (
        <p className="sa-muted cb-empty-hint">No operation groups yet. Add a group to configure API operations.</p>
      )}
      {groups.map(g => (
        <section key={g.id} className="cb-subpanel">
          <OpGroupHead g={g} addOp={addOp} setGroups={setGroups} groups={groups} />
          {g.operations.map(op => (
            <div key={op.id} className="cb-op-row">
              <input value={op.name} onChange={e => setGroups(groups.map(gg => gg.id === g.id ? { ...gg, operations: gg.operations.map(o => o.id === op.id ? { ...o, name: e.target.value } : o) } : gg))} />
              <input value={op.code} onChange={e => setGroups(groups.map(gg => gg.id === g.id ? { ...gg, operations: gg.operations.map(o => o.id === op.id ? { ...o, code: e.target.value } : o) } : gg))} placeholder="GET_JOBS" />
              <select value={op.httpMethod} onChange={e => setGroups(groups.map(gg => gg.id === g.id ? { ...gg, operations: gg.operations.map(o => o.id === op.id ? { ...o, httpMethod: e.target.value } : o) } : gg))}>
                {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map(m => <option key={m}>{m}</option>)}
              </select>
              <input value={op.endpointPath} onChange={e => setGroups(groups.map(gg => gg.id === g.id ? { ...gg, operations: gg.operations.map(o => o.id === op.id ? { ...o, endpointPath: e.target.value } : o) } : gg))} placeholder="/jobs" />
              <label><input type="checkbox" checked={op.active} onChange={e => setGroups(groups.map(gg => gg.id === g.id ? { ...gg, operations: gg.operations.map(o => o.id === op.id ? { ...o, active: e.target.checked } : o) } : gg))} /> Active</label>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}

function OpGroupHead({
  g, groups, setGroups, addOp,
}: {
  g: OperationGroup
  groups: OperationGroup[]
  setGroups: (g: OperationGroup[]) => void
  addOp: (id: string) => void
}) {
  return (
    <>
      <div className="cb-form-grid cb-op-group-meta">
        <Field label="Group name" required>
          <input
            value={g.name}
            onChange={e => setGroups(groups.map(gg => (gg.id === g.id ? { ...gg, name: e.target.value } : gg)))}
            placeholder="Job Management"
          />
        </Field>
        <Field label="Group code" required>
          <input
            value={g.code}
            onChange={e => setGroups(groups.map(gg => (gg.id === g.id ? { ...gg, code: e.target.value } : gg)))}
            placeholder="JOBS"
          />
        </Field>
      </div>
      <div className="cb-cred-head">
        <h4>{g.name || 'Operation group'}</h4>
        <GhostBtn onClick={() => addOp(g.id)}><Plus size={14} /> Add API operation</GhostBtn>
      </div>
    </>
  )
}

// —— Steps 6–8 simplified ——
export function StepSchema({ config, onChange }: { config: ConnectorConfig; onChange: (s: ConnectorConfig['schemas']) => void }) {
  const [json, setJson] = useState('{\n}\n')
  return (
    <div className="cb-split">
      <div>
        <h4>Request schema</h4>
        <textarea className="cb-code" rows={10} value={json} onChange={e => setJson(e.target.value)} />
        <div className="cb-btn-row">
          <GhostBtn onClick={() => {
            try {
              const parsed = JSON.parse(json)
              onChange({ byOperation: { ...config.schemas.byOperation, default: { request: parsed, response: parsed } } })
            } catch { /* ignore */ }
          }}>Import JSON</GhostBtn>
        </div>
      </div>
      <div>
        <h4>Response schema</h4>
        <textarea className="cb-code" rows={10} value={json} readOnly />
        <p className="sa-muted">Generate schema from sample JSON or import JSON Schema in a future pass.</p>
      </div>
    </div>
  )
}

export function StepMapping({ config, onChange }: { config: ConnectorConfig; onChange: (m: ConnectorConfig['mapping']) => void }) {
  const mapping = config.mapping
  const rules = mapping.rules || []

  const targets = mapping.entity === 'Jobs' ? STANDARD_JOB_FIELDS : []

  const addRule = () => onChange({
    ...mapping,
    rules: [...rules, { id: uid(), sourcePath: '', targetField: targets[0] || '', transform: 'Direct Mapping' }],
  })

  const preview = useMemo(() => {
    try {
      const src = mapping.sampleSource && Object.keys(mapping.sampleSource).length ? mapping.sampleSource : {}
      const out: Record<string, unknown> = {}
      rules.forEach(r => {
        if (r.transform === 'Direct Mapping' && r.sourcePath) out[r.targetField] = (src as Record<string, Record<string, string>>).job?.[r.sourcePath.replace('job.', '')]
      })
      return JSON.stringify({ entity: mapping.entity, mapped: out }, null, 2)
    } catch {
      return '{}'
    }
  }, [mapping, rules])

  return (
    <div>
      <Field label="Standard entity">
        <select value={mapping.entity} onChange={e => onChange({ ...mapping, entity: e.target.value })}>
          <option value="">Select entity…</option>
          {STANDARD_ENTITIES.map(e => <option key={e} value={e}>{e}</option>)}
        </select>
      </Field>
      <div className="cb-mapping-grid">
        <div><h4>ATS source fields</h4><p className="sa-muted">Loaded from the response schema you configure in the previous step.</p></div>
        <div>
          <h4>Mappings</h4>
          <GhostBtn onClick={addRule}><Plus size={14} /> Add mapping</GhostBtn>
          {rules.map((r, i) => (
            <MapRuleRow key={r.id} r={r} i={i} rules={rules} mapping={mapping} onChange={onChange} targets={targets} />
          ))}
        </div>
        <div><h4>Techlinx standard fields</h4><ul className="cb-field-list">{targets.map(t => <li key={t}>{t}</li>)}</ul></div>
      </div>
      <pre className="cb-code">{preview}</pre>
    </div>
  )
}

function MapRuleRow({
  r, i, rules, mapping, onChange, targets,
}: {
  r: { id: string; sourcePath: string; targetField: string; transform: string }
  i: number
  rules: typeof mapping.rules
  mapping: ConnectorConfig['mapping']
  onChange: (m: ConnectorConfig['mapping']) => void
  targets: readonly string[]
}) {
  return (
    <div className="cb-map-row">
      <input value={r.sourcePath} placeholder="job.title" onChange={e => {
        const n = [...rules]; n[i] = { ...r, sourcePath: e.target.value }; onChange({ ...mapping, rules: n })
      }} />
      <select value={r.transform} onChange={e => {
        const n = [...rules]; n[i] = { ...r, transform: e.target.value }; onChange({ ...mapping, rules: n })
      }}>
        {TRANSFORM_TYPES.map(t => <option key={t}>{t}</option>)}
      </select>
      <select value={r.targetField} onChange={e => {
        const n = [...rules]; n[i] = { ...r, targetField: e.target.value }; onChange({ ...mapping, rules: n })
      }}>
        {targets.map(t => <option key={t}>{t}</option>)}
      </select>
    </div>
  )
}

export function StepTesting({
  versionId, onSimulate,
}: { versionId: number; onSimulate: (type: string) => Promise<unknown> }) {
  const [result, setResult] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)

  const run = async (type: string) => {
    setBusy(true)
    try {
      const res = await onSimulate(type)
      setResult(res)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <p className="cb-sim-banner">Tests use <strong>simulated API responses</strong>. Real execution will use authorized sandbox credentials via the backend.</p>
      <div className="cb-btn-row">
        <GhostBtn onClick={() => void run('auth')}>Test authentication</GhostBtn>
        <GhostBtn onClick={() => void run('connection')}>Test connection</GhostBtn>
        <GhostBtn onClick={() => void run('operation')}>Execute operation</GhostBtn>
        <GhostBtn onClick={() => void run('mapping')}>Test data mapping</GhostBtn>
        <PrimaryBtn onClick={() => void run('all')}>{busy ? 'Running…' : 'Run all required tests'}</PrimaryBtn>
      </div>
      {result != null && <pre className="cb-code">{JSON.stringify(result, null, 2)}</pre>}
    </div>
  )
}

export function StepReview({
  record, releaseNotes, onReleaseNotes, onValidate,
}: {
  record: AtsConnectorVersion | null
  releaseNotes: string
  onReleaseNotes: (v: string) => void
  onValidate: () => string[]
}) {
  const issues = onValidate()
  const cfg = record?.config
  return (
    <div>
      <ul className="cb-checklist">
        {['General information', 'Protocols', 'Authentication', 'Connection', 'API operations', 'Schemas', 'Data mapping', 'Connector tests'].map(section => (
          <li key={section}><StatusPill status={issues.some(x => x.startsWith(section)) ? 'Incomplete' : 'Complete'} /> {section}</li>
        ))}
      </ul>
      {issues.length > 0 && (
        <div className="cb-review-issues">
          <h4>Validation</h4>
          <ul>{issues.map(i => <li key={i}>{i}</li>)}</ul>
        </div>
      )}
      <Field label="Release notes" required>
        <textarea rows={4} value={releaseNotes} onChange={e => onReleaseNotes(e.target.value)} placeholder="Describe changes in this connector version…" />
      </Field>
      <section className="cb-review-summary">
        <h4>Summary</h4>
        <p><b>{record?.ats_name}</b> · {record?.ats_code} · v{record?.version}</p>
        <p className="sa-muted">Protocols: {(cfg?.protocols?.selected || []).join(', ') || '—'}</p>
        <p className="sa-muted">Auth: {cfg?.authentication?.method || '—'} · Operations: {record?.operations_count ?? 0}</p>
      </section>
    </div>
  )
}

export function validateConfig(config: ConnectorConfig, step: number): string[] {
  const errors: string[] = []
  const g = config.general
  if (step >= 0) {
    if (!g.atsName) errors.push('General information: ATS name is required')
    if (!g.atsCode) errors.push('General information: ATS code is required')
    if (!g.vendorName) errors.push('General information: Vendor name is required')
    if (!g.description) errors.push('General information: Description is required')
  }
  if (step >= 1 && !(config.protocols.selected || []).length) {
    errors.push('Protocols: Select at least one protocol')
  }
  if (step >= 2 && !config.authentication.method) {
    errors.push('Authentication: Select an authentication method')
  }
  if (step >= 3 && !config.connection.baseUrlTemplate) {
    errors.push('Connection: Base URL template is required')
  }
  return errors
}