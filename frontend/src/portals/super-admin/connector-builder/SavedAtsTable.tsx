import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { ConfirmDialog, GhostBtn, StatusPill } from '../components/AdminUi'
import type { AtsConnectorVersion } from './types'

type Props = {
  items: AtsConnectorVersion[]
  loading: boolean
  onOpen: (id: number) => void
  onDelete: (id: number) => Promise<void>
}

function formatCreated(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return iso
  }
}

export default function SavedAtsTable({ items, loading, onOpen, onDelete }: Props) {
  const [pendingDelete, setPendingDelete] = useState<AtsConnectorVersion | null>(null)
  const [deleting, setDeleting] = useState(false)

  const runDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await onDelete(pendingDelete.id)
      setPendingDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return <p className="sa-muted sa-tenant-empty">Loading saved ATS connectors…</p>
  }

  return (
    <>
      <section className="sa-panel sa-data-directory sa-tenant-directory">
        <div className="sa-table-wrap">
          <table className="sa-table sa-data-table sa-tenant-table">
            <thead>
              <tr>
                <th>ATS CODE</th>
                <th>ATS NAME</th>
                <th>VERSION</th>
                <th>STATUS</th>
                <th>CREATED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {items.map(row => (
                <tr key={row.id}>
                  <td><b>{row.ats_code}</b></td>
                  <td>
                    <span className="cb-table-ats-name">
                      {row.logo_url ? (
                        <img src={row.logo_url} alt="" className="cb-table-ats-logo" />
                      ) : null}
                      {row.ats_name}
                    </span>
                  </td>
                  <td>{row.version}</td>
                  <td><StatusPill status={row.status} /></td>
                  <td>{formatCreated(row.created_at)}</td>
                  <td>
                    <div className="cb-table-actions">
                      <GhostBtn onClick={() => onOpen(row.id)}>View</GhostBtn>
                      <button
                        type="button"
                        className="sa-tenant-delete"
                        onClick={() => setPendingDelete(row)}
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && (
            <p className="sa-muted sa-tenant-empty">No ATS connectors yet. Use <b>Add ATS</b> to create one.</p>
          )}
        </div>
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        danger
        title="Delete ATS connector?"
        message={pendingDelete ? (
          <>
            This removes <b>{pendingDelete.ats_name}</b> ({pendingDelete.ats_code}) and all versions from the
            database. This cannot be undone.
          </>
        ) : null}
        confirmLabel={deleting ? 'Deleting…' : 'Delete ATS'}
        cancelLabel="Keep ATS"
        onCancel={() => !deleting && setPendingDelete(null)}
        onConfirm={() => void runDelete()}
      />
    </>
  )
}