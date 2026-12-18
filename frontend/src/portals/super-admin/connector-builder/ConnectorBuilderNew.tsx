import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { PrimaryBtn } from '../components/AdminUi'
import { connectorBuilderApi } from './api'
import { CB_WIZARD_PRESET_KEY } from './marketplace'
import { resolveUniqueAtsCode } from './resolveAtsCode'

type Props = {
  onBack: () => void
  onSaved: () => void
}

export default function ConnectorBuilderNew({ onBack, onSaved }: Props) {
  const [atsName, setAtsName] = useState('')
  const [logoUrl, setLogoUrl] = useState<string | undefined>()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const preset = sessionStorage.getItem(CB_WIZARD_PRESET_KEY)
    sessionStorage.removeItem(CB_WIZARD_PRESET_KEY)
    if (preset && preset !== 'Custom ATS') setAtsName(preset)
  }, [])

  const onLogoFile = (file: File | undefined) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setLogoUrl(String(reader.result))
    reader.readAsDataURL(file)
  }

  const save = async () => {
    const name = atsName.trim()
    if (!name) {
      setError('Enter an ATS name')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const atsCode = await resolveUniqueAtsCode(name)
      await connectorBuilderApi.create({
        ats_name: name,
        ats_code: atsCode,
        logo_url: logoUrl,
        vendor_name: name,
        category: 'ATS',
        connector_version: '1.0.0',
      })
      onSaved()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="sa-tenant-page cb-module cb-new-ats-page">
      <button type="button" className="sa-tenant-back" onClick={onBack}>← Back to Connector Builder</button>

      <div className="cb-new-ats-center">
        <section className="sa-panel cb-new-ats-panel">
          {error && <p className="sa-tenant-form-error cb-new-ats-error">{error}</p>}
          <div className="cb-new-ats-row">
            <label className="cb-new-logo-add" title="Add logo">
              {logoUrl
                ? <img src={logoUrl} alt="" className="cb-new-logo-img" />
                : <Plus size={22} strokeWidth={2} aria-hidden="true" />}
              <input
                type="file"
                accept="image/*"
                className="cb-logo-input"
                onChange={e => onLogoFile(e.target.files?.[0])}
              />
            </label>
            <input
              className="cb-new-ats-name"
              type="text"
              placeholder="ATS name"
              value={atsName}
              onChange={e => setAtsName(e.target.value)}
            />
            <PrimaryBtn onClick={() => !saving && void save()}>Save</PrimaryBtn>
          </div>
        </section>
      </div>
    </div>
  )
}