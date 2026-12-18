import { useCallback, useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { ConfirmDialog, GhostBtn, PrimaryBtn, StatusPill } from '../components/AdminUi'
import { connectorBuilderApi } from './api'
import { slugAtsCode, WIZARD_STEP_HINTS, WIZARD_STEP_SHORT, WIZARD_STEPS } from './constants'
import { CB_WIZARD_PRESET_KEY } from './marketplace'
import type { AtsConnectorVersion, ConnectorConfig } from './types'
import {
  StepAuthentication, StepConnection, StepGeneral, StepMapping, StepOperations,
  StepProtocol, StepReview, StepSchema, StepTesting, validateConfig,
} from './wizardSteps'

const defaultConnection: ConnectorConfig['connection'] = {
  baseUrlTemplate: '',
  apiVersion: '',
  contentType: 'application/json',
  acceptHeader: 'application/json',
  requestTimeoutMs: 30000,
  rateLimitPerMinute: 60,
  maxRetries: 3,
  retryIntervalMs: 1000,
  sslVerification: true,
  headers: [],
  parameters: [],
}

function normalizeConfig(raw: ConnectorConfig | undefined): ConnectorConfig {
  return {
    general: raw?.general || {},
    protocols: raw?.protocols || { selected: [], settings: {} },
    authentication: raw?.authentication || { method: null, settings: {}, credentialFields: [] },
    connection: { ...defaultConnection, ...(raw?.connection || {}) },
    operations: raw?.operations || { groups: [] },
    schemas: raw?.schemas || { byOperation: {} },
    mapping: raw?.mapping || { entity: '', rules: [], sampleSource: {} },
    testing: raw?.testing || { lastResults: [] },
    review: raw?.review || {},
  }
}

type Props = {
  versionId: number | null
  onBack: () => void
  onPublished: (id: number) => void
  /** When set, replaces default Super Admin edit URL after first save. */
  editPathForId?: (id: number) => string
}

export default function ConnectorBuilderWizard({ versionId, onBack, onPublished, editPathForId }: Props) {
  const [step, setStep] = useState(0)
  const [record, setRecord] = useState<AtsConnectorVersion | null>(null)
  const [config, setConfig] = useState<ConnectorConfig>(() => normalizeConfig(undefined))
  const [dirty, setDirty] = useState(false)
  const [codeError, setCodeError] = useState<string>()
  const [releaseNotes, setReleaseNotes] = useState('')
  const [stepErrors, setStepErrors] = useState<string[]>([])
  const [leaveOpen, setLeaveOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 3200)
  }

  const load = useCallback(async (id: number) => {
    const row = await connectorBuilderApi.get(id)
    setRecord(row)
    setConfig(normalizeConfig(row.config))
    setReleaseNotes(row.release_notes || '')
  }, [])

  useEffect(() => {
    if (versionId) void load(versionId)
    else {
      const presetName = sessionStorage.getItem(CB_WIZARD_PRESET_KEY)
      sessionStorage.removeItem(CB_WIZARD_PRESET_KEY)
      const general = presetName ? initialGeneralFromPreset(presetName) : {}
      setRecord(null)
      setConfig(normalizeConfig({ general } as ConnectorConfig))
      setStep(0)
      setDirty(false)
      if (general.atsCode) void checkCode(String(general.atsCode))
    }
  }, [versionId, load])

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault()
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  const checkCode = async (code: string) => {
    if (!code) return
    try {
      const res = await connectorBuilderApi.checkCode(code, record?.connector_id)
      setCodeError(res.available ? undefined : res.message)
    } catch {
      setCodeError(undefined)
    }
  }

  const persist = async (opts?: { continue?: boolean; draftOnly?: boolean }) => {
    const errors = validateConfig(config, step)
    if (errors.length && opts?.continue) {
      setStepErrors(errors)
      return false
    }
    if (codeError) {
      setStepErrors(['ATS code is not available'])
      return false
    }
    setSaving(true)
    setStepErrors([])
    try {
      const generalPayload = {
        ats_name: config.general.atsName,
        ats_code: config.general.atsCode,
        atsName: config.general.atsName,
        atsCode: config.general.atsCode,
        logo_url: config.general.logoUrl,
        logoUrl: config.general.logoUrl,
        vendor_name: config.general.vendorName,
        vendorName: config.general.vendorName,
        category: config.general.category || 'ATS',
        description: config.general.description,
        website: config.general.website,
        api_docs_url: config.general.apiDocsUrl,
        apiDocsUrl: config.general.apiDocsUrl,
        connector_version: config.general.connectorVersion || '1.0.0',
      }

      let id = versionId
      if (!id) {
        const created = await connectorBuilderApi.create({
          ats_name: String(config.general.atsName || ''),
          ats_code: String(config.general.atsCode || ''),
          logo_url: config.general.logoUrl as string | undefined,
          vendor_name: String(config.general.vendorName || ''),
          category: 'ATS',
          description: String(config.general.description || ''),
          website: config.general.website as string | undefined,
          api_docs_url: config.general.apiDocsUrl as string | undefined,
          connector_version: String(config.general.connectorVersion || '').trim() || '1.0.0',
        })
        id = created.id
        setRecord(created)
        const editPath = editPathForId?.(id) ?? `/super-admin/connector-builder/edit/${id}`
        window.history.replaceState({}, '', editPath)
      }

      const updated = await connectorBuilderApi.patch(id!, {
        general: generalPayload,
        protocols: config.protocols,
        authentication: config.authentication,
        connection: config.connection,
        operations: config.operations,
        schemas: config.schemas,
        mapping: config.mapping,
        testing: config.testing,
        review: config.review,
        release_notes: releaseNotes || undefined,
      })
      setRecord(updated)
      setConfig(normalizeConfig(updated.config))
      setDirty(false)
      showToast(opts?.draftOnly ? 'Draft saved' : 'Configuration saved')
      if (opts?.continue && step < WIZARD_STEPS.length - 1) setStep(s => s + 1)
      return true
    } catch (e) {
      setStepErrors([e instanceof Error ? e.message : 'Save failed'])
      return false
    } finally {
      setSaving(false)
    }
  }

  const publish = async () => {
    const issues = validateAll(config)
    if (issues.length) {
      setStepErrors(issues)
      return
    }
    if (!releaseNotes.trim()) {
      setStepErrors(['Review & Publish: Release notes are required'])
      return
    }
    const ok = await persist({ draftOnly: true })
    const id = record?.id ?? versionId
    if (!ok || !id) return
    try {
      const pub = await connectorBuilderApi.publish(id, releaseNotes.trim())
      showToast('Published (simulated validation — production checks will run server-side)')
      onPublished(pub.id)
    } catch (e) {
      setStepErrors([e instanceof Error ? e.message : 'Publish failed'])
    }
  }

  const stepContent = () => {
    switch (step) {
      case 0:
        return (
          <StepGeneral
            config={config}
            codeError={codeError}
            onCheckCode={code => void checkCode(code)}
            onChange={patch => { setConfig(c => ({ ...c, general: { ...c.general, ...patch } })); setDirty(true) }}
          />
        )
      case 1:
        return <StepProtocol config={config} onChange={p => { setConfig(c => ({ ...c, protocols: p })); setDirty(true) }} />
      case 2:
        return <StepAuthentication config={config} onChange={a => { setConfig(c => ({ ...c, authentication: a })); setDirty(true) }} />
      case 3:
        return <StepConnection config={config} onChange={conn => { setConfig(c => ({ ...c, connection: conn })); setDirty(true) }} />
      case 4:
        return <StepOperations config={config} onChange={o => { setConfig(c => ({ ...c, operations: o })); setDirty(true) }} />
      case 5:
        return <StepSchema config={config} onChange={s => { setConfig(c => ({ ...c, schemas: s })); setDirty(true) }} />
      case 6:
        return <StepMapping config={config} onChange={m => { setConfig(c => ({ ...c, mapping: m })); setDirty(true) }} />
      case 7:
        return (
          <StepTesting
            versionId={record?.id ?? versionId ?? 0}
            onSimulate={async type => {
              const id = record?.id ?? versionId
              if (!id) throw new Error('Save draft before running tests')
              const res = await connectorBuilderApi.simulateTest(id, { test_type: type, environment: 'sandbox' })
              return res.result
            }}
          />
        )
      case 8:
        return (
          <StepReview
            record={record}
            releaseNotes={releaseNotes}
            onReleaseNotes={v => { setReleaseNotes(v); setDirty(true) }}
            onValidate={() => validateAll(config)}
          />
        )
      default:
        return null
    }
  }

  const stepValid = validateConfig(config, step).length === 0
  const completed = WIZARD_STEPS.map((_, i) => i < step || (i === step && stepValid))
  const progressPct = Math.round(((step + (stepValid ? 1 : 0.35)) / WIZARD_STEPS.length) * 100)
  const displayName = record?.ats_name || String(config.general.atsName || 'New ATS connector')
  const statusLabel = record?.status || 'Draft'

  const requestBack = () => {
    if (dirty) setLeaveOpen(true)
    else onBack()
  }

  return (
    <div className="sa-tenant-page cb-module cb-wizard">
      <button type="button" className="sa-tenant-back" onClick={requestBack}>← Back to Connector Builder</button>

      <div className="sa-tenant-list-head cb-wizard-head">
        <div>
          <span className="sa-eyebrow">CONFIGURE ATS</span>
          <h2 className="sa-tenant-list-title">{displayName}</h2>
          <p className="sa-tenant-list-desc">
            Step {step + 1} of {WIZARD_STEPS.length} · {WIZARD_STEPS[step]}
            {dirty && <span className="cb-wizard-unsaved"> · Unsaved changes</span>}
          </p>
        </div>
        <div className="cb-wizard-head-meta">
          <StatusPill status={statusLabel} />
          {record?.ats_code && <span className="cb-wizard-code">{record.ats_code}</span>}
        </div>
      </div>

      <div className="cb-wizard-progress" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
        <span className="cb-wizard-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="cb-wizard-layout">
        <aside className="cb-wizard-nav" aria-label="Wizard steps">
          <ol className="cb-wizard-steps">
            {WIZARD_STEPS.map((label, i) => (
              <li key={label}>
                <button
                  type="button"
                  className={`cb-wizard-step-btn ${i === step ? 'is-current' : ''} ${completed[i] ? 'is-done' : ''}`}
                  onClick={() => setStep(i)}
                  aria-current={i === step ? 'step' : undefined}
                >
                  <span className="cb-wizard-step-marker" aria-hidden="true">
                    {completed[i] && i !== step ? <Check size={14} strokeWidth={2.5} /> : i + 1}
                  </span>
                  <span className="cb-wizard-step-text">
                    <span className="cb-wizard-step-short">{WIZARD_STEP_SHORT[i]}</span>
                    <span className="cb-wizard-step-full">{label}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </aside>

        <div className="cb-wizard-main">
          <section className="sa-panel cb-step-panel">
            {step !== 0 && (
              <header className="cb-step-panel-head">
                <h3 className="cb-section-title">{WIZARD_STEPS[step]}</h3>
                <p className="cb-step-hint">{WIZARD_STEP_HINTS[step]}</p>
              </header>
            )}
            {stepErrors.length > 0 && (
              <ul className="cb-step-errors">{stepErrors.map(e => <li key={e}>{e}</li>)}</ul>
            )}
            <div className="cb-step-body">{stepContent()}</div>
          </section>

          <footer className="cb-wizard-footer-bar">
            <GhostBtn onClick={() => step > 0 && setStep(s => Math.max(0, s - 1))}>Previous</GhostBtn>
            <div className="cb-wizard-footer-right">
              <GhostBtn onClick={() => !saving && void persist({ draftOnly: true })}>Save draft</GhostBtn>
              {step < WIZARD_STEPS.length - 1 ? (
                <PrimaryBtn onClick={() => !saving && void persist({ continue: true })}>Save &amp; continue</PrimaryBtn>
              ) : (
                <>
                  <GhostBtn onClick={() => setStepErrors(validateAll(config))}>Validate</GhostBtn>
                  <PrimaryBtn onClick={() => !saving && record?.status !== 'Published' && void publish()}>Publish ATS</PrimaryBtn>
                </>
              )}
            </div>
          </footer>
        </div>
      </div>

      {toast && <div className="cb-toast" role="status">{toast}</div>}

      <ConfirmDialog
        open={leaveOpen}
        title="Unsaved changes"
        message="You have unsaved changes. Leave the wizard without saving?"
        confirmLabel="Leave"
        danger
        onCancel={() => setLeaveOpen(false)}
        onConfirm={() => { setLeaveOpen(false); setDirty(false); onBack() }}
      />
    </div>
  )
}

function initialGeneralFromPreset(presetName: string): ConnectorConfig['general'] {
  if (presetName === 'Custom ATS') {
    return { atsPreset: 'Custom ATS', atsName: '', atsCode: '', category: 'ATS', connectorVersion: '1.0.0' }
  }
  return {
    atsPreset: presetName,
    atsName: presetName,
    atsCode: slugAtsCode(presetName),
    vendorName: presetName,
    category: 'ATS',
    connectorVersion: '1.0.0',
  }
}

function validateAll(config: ConnectorConfig): string[] {
  let all: string[] = []
  for (let i = 0; i <= 6; i++) all = [...all, ...validateConfig(config, i)]
  if (!(config.operations.groups || []).some(g => g.operations.length > 0)) {
    all.push('API operations: Configure at least one API operation')
  }
  return all
}