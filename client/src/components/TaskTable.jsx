import { CalendarDays, Check, Circle, Clock3, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'

function formatDueDate(value) {
  const date = new Date(value)
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date)
}

function isOverdue(task) {
  if (task.status === 'Completed') return false
  const due = new Date(task.dueDate)
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  return due < today
}

function StatusIcon({ status }) {
  if (status === 'Completed') return <Check size={12} />
  if (status === 'In Progress') return <Clock3 size={12} />
  return <Circle size={11} />
}

export default function TaskTable({ tasks, onEdit, onDelete, onStatusChange, compact = false }) {
  if (!tasks.length) return null
  return (
    <div className={`task-table-wrap ${compact ? 'task-table-compact' : ''}`}>
      <table className="task-table">
        <thead><tr><th>TASK</th><th>PRIORITY</th><th>STATUS</th><th>DUE DATE</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task._id}>
              <td className="task-name-cell">
                <span className={`task-marker ${task.status === 'Completed' ? 'task-marker-done' : ''}`}><StatusIcon status={task.status} /></span>
                <div className="task-title-wrap"><strong className={task.status === 'Completed' ? 'task-title-completed' : ''}>{task.title}</strong>{task.description && <span>{task.description}</span>}</div>
              </td>
              <td><span className={`priority-badge priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span></td>
              <td><label className={`status-badge status-${task.status.toLowerCase().replace(' ', '-')}`}><StatusIcon status={task.status} /><select aria-label={`Change status for ${task.title}`} value={task.status} onChange={(event) => onStatusChange(task, event.target.value)}><option>Pending</option><option>In Progress</option><option>Completed</option></select></label></td>
              <td><span className={`due-date ${isOverdue(task) ? 'due-overdue' : ''}`}><CalendarDays size={14} />{formatDueDate(task.dueDate)}{isOverdue(task) && <em>Overdue</em>}</span></td>
              <td><div className="row-actions"><button type="button" title="Edit task" aria-label={`Edit ${task.title}`} onClick={() => onEdit(task)}><Pencil size={15} /></button><button type="button" title="Delete task" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task)}><Trash2 size={15} /></button><MoreHorizontal size={17} className="row-more" /></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
