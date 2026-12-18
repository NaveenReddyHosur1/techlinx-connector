import { useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, Eye, EyeOff, Sparkles } from 'lucide-react'
import './portal-login.css'

export type PortalLoginConfig = {
  portalLabel: string
  theme: 'super' | 'tenant' | 'connector'
  heroTitle: ReactNode
  heroText: string
  lead: ReactNode
  defaultUserId: string
  defaultPassword: string
  userPlaceholder: string
  validate: (userId: string, password: string) => boolean
  invalidMessage: string
  demoHint: ReactNode
}

type Props = {
  config: PortalLoginConfig
  onSuccess: () => void
  onBack: () => void
}

export default function PortalLoginLayout({ config, onSuccess, onBack }: Props) {
  const [userId, setUserId] = useState(config.defaultUserId)
  const [password, setPassword] = useState(config.defaultPassword)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (config.validate(userId, password)) {
      setError('')
      onSuccess()
      return
    }
    setError(config.invalidMessage)
  }

  return (
    <div className="sa-shell">
      <section className={`sa-hero sa-theme-${config.theme}`}>
        <div className="sa-rings" aria-hidden="true">
          <i /><i /><i />
        </div>
        <Sparkles className="sa-spark" size={18} />
        <div className="sa-hero-copy">
          <h1>{config.heroTitle}</h1>
          <p>{config.heroText}</p>
        </div>
        <small>© 2026 Techlinx Connect. All rights reserved.</small>
      </section>

      <section className="sa-panel">
        <form className="sa-form" onSubmit={submit}>
          <div className="sa-logo">
            Techlinx<span>connect</span>
          </div>
          <span className="sa-portal-tag">{config.portalLabel}</span>
          <h2>Welcome Back!</h2>
          <p className="sa-lead">{config.lead}</p>

          <label className="sa-field">
            <span className="sr-only">User ID</span>
            <input
              value={userId}
              onChange={e => { setUserId(e.target.value); setError('') }}
              placeholder={config.userPlaceholder}
              autoComplete="username"
            />
          </label>

          <label className="sa-field sa-password">
            <span className="sr-only">Password</span>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => { setPassword(e.target.value); setError('') }}
              placeholder="Password"
              autoComplete="current-password"
            />
            <button
              type="button"
              className="sa-eye"
              onClick={() => setShowPassword(v => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </label>

          {error && <div className="sa-error">{error}</div>}
          <p className="sa-demo-hint">{config.demoHint}</p>
          <button type="submit" className="sa-submit">Login Now</button>
          <button type="button" className="sa-back" onClick={onBack}>
            <ArrowLeft size={14} /> Back to workspace home
          </button>
        </form>
      </section>
    </div>
  )
}