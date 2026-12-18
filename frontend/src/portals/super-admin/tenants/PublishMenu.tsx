import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import type { TenantPublishTarget } from '../types'
import { PUBLISH_TECHLINX_DEV_LABEL, TECHLINX_DEV_PORTAL_HOST } from './constants'

const MENU_WIDTH = 248

type Props = {
  current: TenantPublishTarget | null | undefined
  disabled?: boolean
  onPublish: (target: TenantPublishTarget) => Promise<void>
}

export default function PublishMenu({ current, disabled, onPublish }: Props) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 })

  const updatePosition = useCallback(() => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    let left = rect.right - MENU_WIDTH
    left = Math.max(8, Math.min(left, window.innerWidth - MENU_WIDTH - 8))
    setMenuPos({ top: rect.bottom + 6, left })
  }, [])

  useLayoutEffect(() => {
    if (!open) return
    updatePosition()
    const onScroll = () => updatePosition()
    const onResize = () => updatePosition()
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
    }
  }, [open, updatePosition])

  const run = async () => {
    setOpen(false)
    setBusy(true)
    try {
      await onPublish('dev_team')
    } finally {
      setBusy(false)
    }
  }

  const portal =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div className="sa-publish-portal-root" role="presentation">
            <button
              type="button"
              className="sa-publish-backdrop"
              aria-label="Close publish menu"
              onClick={() => setOpen(false)}
            />
            <ul
              className="sa-publish-dropdown sa-publish-dropdown-portal"
              role="menu"
              style={{ top: menuPos.top, left: menuPos.left, width: MENU_WIDTH }}
            >
              <li>
                <button type="button" role="menuitem" onClick={() => void run()}>
                  <span className="sa-publish-option-label">Publish to {PUBLISH_TECHLINX_DEV_LABEL}</span>
                  <small>Visible at {TECHLINX_DEV_PORTAL_HOST}</small>
                </button>
              </li>
            </ul>
          </div>,
          document.body,
        )
      : null

  return (
    <div className={`sa-publish-menu ${open ? 'is-open' : ''}`}>
      <button
        ref={triggerRef}
        type="button"
        className="sa-btn sa-btn-primary sa-publish-trigger"
        disabled={disabled || busy}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={e => {
          e.stopPropagation()
          if (disabled || busy) return
          if (!open) updatePosition()
          setOpen(o => !o)
        }}
      >
        {busy ? 'Publishing…' : current === 'dev_team' ? 'Republish' : 'Publish'}
        <ChevronDown size={14} aria-hidden />
      </button>
      {portal}
    </div>
  )
}