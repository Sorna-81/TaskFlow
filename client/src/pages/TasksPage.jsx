import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDownWideNarrow, CircleAlert, ListFilter, Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import ConfirmDialog from '../components/ConfirmDialog'
import TaskModal from '../components/TaskModal'
import TaskTable from '../components/TaskTable'
import { useToast } from '../context/useToast'
import api, { getErrorMessage } from '../services/api'

export default function TasksPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('')
  const [status, setStatus] = useState('')
  const [overdue, setOverdue] = useState(false)
  const [sort, setSort] = useState('dueDate')
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(() => searchParams.get('new') === '1')
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const { notify } = useToast()
  const hasFilters = Boolean(search || priority || status || overdue)

  const loadTasks = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = { sort }
      if (search.trim()) params.search = search.trim()
      if (priority) params.priority = priority
      if (status) params.status = status
      if (overdue) params.overdue = 'true'
      const { data } = await api.get('/tasks', { params })
      setTasks(data.tasks)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [search, priority, status, overdue, sort])

  useEffect(() => {
    const timer = window.setTimeout(loadTasks, 180)
    return () => window.clearTimeout(timer)
  }, [loadTasks])

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setSearchParams({}, { replace: true })
    }
    const taskId = searchParams.get('edit')
    if (taskId) {
      api.get(`/tasks/${taskId}`).then(({ data }) => setEditing(data.task)).catch((requestError) => notify(getErrorMessage(requestError), 'error')).finally(() => setSearchParams({}, { replace: true }))
    }
    const deleteId = searchParams.get('delete')
    if (deleteId) {
      api.get(`/tasks/${deleteId}`).then(({ data }) => setDeleting(data.task)).catch((requestError) => notify(getErrorMessage(requestError), 'error')).finally(() => setSearchParams({}, { replace: true }))
    }
  }, [searchParams, setSearchParams, notify])

  async function saveTask(values) {
    setBusy(true)
    try {
      if (editing) await api.patch(`/tasks/${editing._id}`, values)
      else await api.post('/tasks', values)
      setEditing(null)
      setCreating(false)
      notify(editing ? 'Your task has been updated.' : 'Task added to your plan.')
      await loadTasks()
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
      throw requestError
    } finally {
      setBusy(false)
    }
  }

  async function removeTask() {
    setBusy(true)
    try {
      await api.delete(`/tasks/${deleting._id}`)
      setDeleting(null)
      notify('Task deleted.')
      await loadTasks()
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    } finally {
      setBusy(false)
    }
  }

  async function changeStatus(task, nextStatus) {
    try {
      await api.patch(`/tasks/${task._id}`, { status: nextStatus })
      await loadTasks()
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    }
  }

  function clearFilters() {
    setSearch('')
    setPriority('')
    setStatus('')
    setOverdue(false)
  }

  return (
    <div className="tasks-page">
      <section className="page-heading-row"><div><span className="eyebrow">YOUR WORK, WELL ORGANIZED</span><h1>My tasks</h1><p>Keep the details close and the next step clear.</p></div><button type="button" className="button button-primary" onClick={() => setCreating(true)}><Plus size={18} /> New task</button></section>
      <section className="task-toolbar panel">
        <label className="search-field"><Search size={18} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks..." aria-label="Search tasks by title" />{search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')}><X size={15} /></button>}</label>
        <div className="toolbar-divider" />
        <div className="filter-control"><ListFilter size={16} /><select aria-label="Filter by priority" value={priority} onChange={(event) => setPriority(event.target.value)}><option value="">All priorities</option><option>High</option><option>Medium</option><option>Low</option></select></div>
        <div className="filter-control"><SlidersHorizontal size={16} /><select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option><option>Pending</option><option>In Progress</option><option>Completed</option></select></div>
        <label className={`overdue-toggle ${overdue ? 'overdue-toggle-on' : ''}`}><input type="checkbox" checked={overdue} onChange={(event) => setOverdue(event.target.checked)} /><span className="toggle-track"><i /></span><span>Overdue</span></label>
        <div className="filter-control sort-control"><ArrowDownWideNarrow size={16} /><select aria-label="Sort tasks by due date" value={sort} onChange={(event) => setSort(event.target.value)}><option value="dueDate">Due date</option><option value="dueDate-desc">Due date (latest)</option></select></div>
      </section>
      <section className="task-list-panel panel">
        <div className="task-list-heading"><div><h2>All tasks <span className="task-count">{tasks.length}</span></h2><p>{hasFilters ? 'Showing matching tasks' : 'A clear view of everything on your plate.'}</p></div>{hasFilters && <button type="button" className="clear-filters" onClick={clearFilters}>Clear filters <X size={14} /></button>}</div>
        {error && <div className="inline-error task-error" role="alert"><CircleAlert size={18} /><span>{error}</span><button type="button" onClick={loadTasks}>Try again</button></div>}
        {loading ? <div className="loading-panel"><span className="spinner" />Loading your tasks…</div> : tasks.length ? <TaskTable tasks={tasks} onEdit={setEditing} onDelete={setDeleting} onStatusChange={changeStatus} /> : error ? null : (
          <div className="empty-state tasks-empty"><div className="empty-icon"><Search size={19} /></div><strong>{hasFilters ? 'No tasks match those filters' : 'Your task list is ready'}</strong><p>{hasFilters ? 'Try changing your search or clearing the filters.' : 'Add your first task and give your day a little direction.'}</p>{hasFilters ? <button className="button button-outline" type="button" onClick={clearFilters}>Clear filters</button> : <button className="button button-primary" type="button" onClick={() => setCreating(true)}><Plus size={16} /> Create your first task</button>}</div>
        )}
      </section>
      <div className="tasks-bottom-note"><span>Showing {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</span><span>One thing at a time <i>✦</i></span></div>
      {(creating || editing) && <TaskModal task={editing} onClose={() => { setCreating(false); setEditing(null) }} onSave={saveTask} saving={busy} />}
      {deleting && <ConfirmDialog title="Delete this task?" message={`“${deleting.title}” will be permanently removed from your task list.`} onCancel={() => setDeleting(null)} onConfirm={removeTask} busy={busy} />}
    </div>
  )
}
