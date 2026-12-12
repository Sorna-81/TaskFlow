import { AlertTriangle } from 'lucide-react'

export default function ConfirmDialog({ title, message, onCancel, onConfirm, busy }) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onCancel() }}>
      <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
        <div className="confirm-icon"><AlertTriangle size={22} /></div>
        <h2 id="confirm-title">{title}</h2><p>{message}</p>
        <div className="confirm-actions"><button className="button button-quiet" type="button" onClick={onCancel} disabled={busy}>Keep task</button><button className="button button-danger" type="button" onClick={onConfirm} disabled={busy}>{busy ? 'Deleting…' : 'Delete task'}</button></div>
      </section>
    </div>
  )
}
