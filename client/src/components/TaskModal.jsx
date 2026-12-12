import { useEffect, useState } from 'react'
import { CalendarDays, X } from 'lucide-react'

const emptyTask = { title: '', description: '', priority: 'Medium', status: 'Pending', dueDate: '' }

export default function TaskModal({ task, onClose, onSave, saving }) {
  const [form, setForm] = useState(() => task ? {
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    status: task.status,
    dueDate: new Date(task.dueDate).toISOString().slice(0, 10),
  } : emptyTask)
  const [error, setError] = useState('')

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape' && !saving) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, saving])

  function update(key, value) {
    setError('')
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    if (!form.title.trim()) return setError('Give your task a title before saving.')
    if (!form.dueDate) return setError('Choose a due date for this task.')
    try {
      await onSave({ ...form, title: form.title.trim(), description: form.description.trim(), dueDate: new Date(`${form.dueDate}T00:00:00.000Z`).toISOString() })
    } catch {
      setError('We couldn’t save this task. Please try again.')
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose() }}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <div className="modal-heading">
          <div><span className="eyebrow">{task ? 'UPDATE YOUR PLAN' : 'MAKE IT HAPPEN'}</span><h2 id="task-modal-title">{task ? 'Edit task' : 'Create a task'}</h2><p>Keep the important details in one place.</p></div>
          <button type="button" className="icon-button modal-close" aria-label="Close dialog" onClick={onClose} disabled={saving}><X size={19} /></button>
        </div>
        <form onSubmit={submit} className="task-form">
          <label className="field-label">Task name <span>*</span><input autoFocus maxLength="120" value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="e.g. Prepare project proposal" /></label>
          <label className="field-label">Description <span className="optional">(optional)</span><textarea rows="3" maxLength="2000" value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="Add a few details to help you get started..." /></label>
          <div className="form-row">
            <label className="field-label">Priority<select value={form.priority} onChange={(event) => update('priority', event.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label>
            <label className="field-label">Status<select value={form.status} onChange={(event) => update('status', event.target.value)}><option>Pending</option><option>In Progress</option><option>Completed</option></select></label>
          </div>
          <label className="field-label">Due date <span>*</span><div className="date-input-wrap"><CalendarDays size={17} /><input type="date" value={form.dueDate} onChange={(event) => update('dueDate', event.target.value)} /></div></label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose} disabled={saving}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? <><span className="button-spinner" />Saving…</> : task ? 'Save changes' : 'Create task'}</button></div>
        </form>
      </section>
    </div>
  )
}
