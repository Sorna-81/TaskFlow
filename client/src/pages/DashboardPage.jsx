import { useCallback, useEffect, useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, CheckCheck, CircleAlert, Clock3, Plus, Sparkles, Target } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import TaskTable from '../components/TaskTable'
import TaskModal from '../components/TaskModal'
import { useToast } from '../context/useToast'
import api, { getErrorMessage } from '../services/api'

function StatCard({ label, value, note, icon: Icon, tone, trend }) {
  return (
    <article className="stat-card">
      <div className="stat-card-top"><span className="stat-label">{label}</span><span className={`stat-icon stat-icon-${tone}`}><Icon size={18} /></span></div>
      <div className="stat-value">{value}<span>{note}</span></div>
      <div className={`stat-foot stat-foot-${tone}`}><span className="stat-trend">{trend === 'down' ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}{label === 'Overdue' ? 'Needs attention' : label === 'Done' ? 'Great progress' : 'On your radar'}</span><span>in your workspace</span></div>
    </article>
  )
}

function friendlyDate() {
  return new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
}

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const { notify } = useToast()
  const navigate = useNavigate()

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data: response } = await api.get('/dashboard/stats')
      setData(response)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    api.get('/dashboard/stats')
      .then(({ data: response }) => { if (active) setData(response) })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function createTask(values) {
    setSaving(true)
    try {
      await api.post('/tasks', values)
      setModalOpen(false)
      notify('Task added to your plan.')
      await load()
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
      throw requestError
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(task, status) {
    try {
      await api.patch(`/tasks/${task._id}`, { status })
      await load()
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    }
  }

  const stats = data?.stats
  return (
    <div className="dashboard-page">
      <section className="welcome-row">
        <div><div className="welcome-date"><span className="live-dot" />{friendlyDate()}</div><h1>Your day, <span>in focus.</span></h1><p>A little progress today adds up to big things.</p></div>
        <button type="button" className="button button-primary welcome-add" onClick={() => setModalOpen(true)}><Plus size={18} /> Add a task</button>
      </section>

      {error && data && <div className="inline-error" role="alert"><CircleAlert size={18} /><span>{error}</span><button type="button" onClick={load}>Try again</button></div>}

      {loading && !data ? <div className="loading-panel"><span className="spinner" />Loading your overview…</div> : error && !data ? (
        <div className="panel unavailable-panel"><CircleAlert size={22} /><strong>Your overview couldn’t load</strong><p>{error}</p><button type="button" className="button button-outline" onClick={load}>Try again</button></div>
      ) : (
        <>
          <section className="stats-grid" aria-label="Task statistics">
            <StatCard label="Total tasks" value={stats?.total ?? 0} note="all time" icon={Target} tone="blue" trend="up" />
            <StatCard label="In progress" value={stats?.inProgress ?? 0} note="active" icon={Clock3} tone="violet" trend="up" />
            <StatCard label="Done" value={stats?.completed ?? 0} note={`${stats?.completionRate ?? 0}% complete`} icon={CheckCheck} tone="green" trend="up" />
            <StatCard label="Overdue" value={stats?.overdue ?? 0} note="to catch up" icon={CircleAlert} tone="amber" trend="down" />
          </section>

          <section className="focus-banner">
            <div className="focus-symbol"><Sparkles size={19} /></div>
            <div className="focus-copy"><strong>Every task starts with one small step.</strong><span>{stats?.pending ? `You have ${stats.pending} task${stats.pending === 1 ? '' : 's'} ready when you are.` : 'Your task list is clear. Add something you want to make happen.'}</span></div>
            <div className="focus-progress">            <div className="progress-ring" style={{ '--progress': `${stats?.completionRate ?? 0}%` }}><span>{stats?.completionRate ?? 0}<small>%</small></span></div><div><strong>Completion</strong><span>overall progress</span></div></div>
            <button type="button" className="button button-outline" onClick={() => navigate('/tasks')}>View tasks <ArrowRight size={15} /></button>
          </section>

          <div className="dashboard-columns">
            <section className="panel recent-panel">
              <div className="panel-heading"><div><span className="eyebrow">KEEP THE MOMENTUM</span><h2>Recently added</h2></div><Link className="text-link" to="/tasks">All tasks <ArrowRight size={15} /></Link></div>
              {data?.recentTasks?.length ? <TaskTable tasks={data.recentTasks} compact onStatusChange={updateStatus} onEdit={(task) => navigate(`/tasks?edit=${task._id}`)} onDelete={(task) => navigate(`/tasks?delete=${task._id}`)} /> : (
                <div className="empty-state dashboard-empty"><div className="empty-icon"><Check size={20} /></div><strong>A fresh start</strong><p>Your tasks will show up here once you add one.</p><button type="button" className="button button-outline" onClick={() => setModalOpen(true)}><Plus size={16} /> Create a task</button></div>
              )}
            </section>

            <section className="panel deadlines-panel">
              <div className="panel-heading"><div><span className="eyebrow">STAY ONE STEP AHEAD</span><h2>Coming up</h2></div><span className="deadline-count">{data?.upcomingTasks?.length ?? 0}</span></div>
              {data?.upcomingTasks?.length ? <div className="upcoming-list">{data.upcomingTasks.map((task, index) => {
                const date = new Date(task.dueDate)
                return <article className="upcoming-item" key={task._id}><div className={`deadline-date ${index === 0 ? 'deadline-date-soon' : ''}`}><span>{new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(date)}</span><strong>{new Intl.DateTimeFormat('en', { day: '2-digit', timeZone: 'UTC' }).format(date)}</strong></div><div className="upcoming-details"><strong>{task.title}</strong><span>{task.status} · {task.priority} priority</span></div><span className={`upcoming-priority priority-dot-${task.priority.toLowerCase()}`} /></article>
              })}</div> : <div className="empty-state deadlines-empty"><div className="empty-icon empty-icon-green"><Check size={20} /></div><strong>All clear ahead</strong><p>No upcoming deadlines right now.</p></div>}
              <Link to="/tasks" className="deadline-footer">See your task plan <ArrowRight size={15} /></Link>
            </section>
          </div>
        </>
      )}
      {modalOpen && <TaskModal onClose={() => setModalOpen(false)} onSave={createTask} saving={saving} />}
    </div>
  )
}
