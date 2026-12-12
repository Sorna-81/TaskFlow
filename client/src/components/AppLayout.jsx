import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, CircleHelp, LayoutDashboard, ListTodo, LogOut, Menu, Plus, UserRound, X } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { useToast } from '../context/useToast'
import { getErrorMessage } from '../services/api'

const navigation = [
  { label: 'Overview', to: '/', icon: LayoutDashboard, end: true },
  { label: 'My tasks', to: '/tasks', icon: ListTodo },
  { label: 'Profile', to: '/profile', icon: UserRound },
]

export default function AppLayout() {
  const { user, signOut } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const title = location.pathname === '/tasks' ? 'My tasks' : location.pathname === '/profile' ? 'Profile' : 'Overview'

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      notify(getErrorMessage(error), 'error')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="app-shell">
      {menuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><ListTodo size={21} strokeWidth={2.5} /></div>
          <span>taskflow<span className="brand-period">.</span></span>
          <button type="button" className="icon-button sidebar-close" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X size={18} /></button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-picker">
          <div className="workspace-avatar">T</div>
          <div className="workspace-copy"><strong>My workspace</strong><span>Personal plan</span></div>
          <ChevronDown size={16} className="muted-icon" />
        </div>

        <div className="nav-caption">MENU</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ label, to, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
              <Icon size={18} strokeWidth={1.9} /><span>{label}</span>
              {label === 'My tasks' && <span className="nav-arrow">›</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-tip">
          <div className="tip-icon"><CircleHelp size={17} /></div>
          <strong>Make time for what matters</strong>
          <p>Small steps, steady progress. You’ve got this.</p>
        </div>

        <div className="sidebar-bottom">
          <div className="user-card">
            <div className="avatar">{user?.name?.slice(0, 1).toUpperCase() || 'U'}</div>
            <div className="user-copy"><strong>{user?.name}</strong><span>{user?.email}</span></div>
            <button type="button" className="icon-button logout-button" title="Sign out" aria-label="Sign out" onClick={handleSignOut} disabled={signingOut}><LogOut size={17} /></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <button type="button" className="icon-button menu-button" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
            <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{title}</strong></div>
          </div>
          <div className="topbar-actions">
            <span className="today-label">{new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</span>
            <div className="topbar-divider" />
            <span className="notification-indicator" aria-hidden="true"><Bell size={18} /><i /></span>
            <button type="button" className="topbar-avatar" onClick={() => navigate('/profile')} aria-label="Open your profile">{user?.name?.slice(0, 1).toUpperCase() || 'U'}</button>
            <button type="button" className="button button-primary topbar-add" onClick={() => navigate('/tasks?new=1')}><Plus size={17} /> New task</button>
          </div>
        </header>
        <div className="page-content"><Outlet /></div>
        <footer className="app-footer"><span>Made for a little more focus.</span><span>TaskFlow © {new Date().getFullYear()}</span></footer>
      </main>
    </div>
  )
}
