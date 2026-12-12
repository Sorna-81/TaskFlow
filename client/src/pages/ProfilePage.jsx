import { CalendarDays, Check, Clock3, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../context/useAuth'

export default function ProfilePage() {
  const { user } = useAuth()
  const createdDate = user?.createdAt ? new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(user.createdAt)) : '—'
  return (
    <div className="profile-page">
      <section className="page-heading-row"><div><span className="eyebrow">YOUR ACCOUNT</span><h1>Profile</h1><p>Your personal details and account security.</p></div></section>
      <section className="profile-hero panel"><div className="profile-avatar">{user?.name?.slice(0, 1).toUpperCase() || 'U'}<span><Check size={13} /></span></div><div className="profile-identity"><span className="eyebrow">TASKFLOW MEMBER</span><h2>{user?.name}</h2><p>{user?.email}</p></div><span className="profile-active"><i /> Active account</span></section>
      <div className="profile-grid">
        <section className="panel profile-details"><div className="profile-panel-heading"><div><span className="eyebrow">PERSONAL INFORMATION</span><h2>Account details</h2></div><div className="profile-panel-icon"><UserRound size={18} /></div></div>
          <div className="detail-row"><div className="detail-icon"><UserRound size={17} /></div><div><span>Full name</span><strong>{user?.name}</strong></div></div>
          <div className="detail-row"><div className="detail-icon"><Mail size={17} /></div><div><span>Email address</span><strong>{user?.email}</strong></div></div>
          <div className="detail-row"><div className="detail-icon"><CalendarDays size={17} /></div><div><span>Member since</span><strong>{createdDate}</strong></div></div>
        </section>
        <section className="panel security-panel"><div className="profile-panel-heading"><div><span className="eyebrow">ACCOUNT PROTECTION</span><h2>Security & privacy</h2></div><div className="profile-panel-icon security-good"><ShieldCheck size={18} /></div></div>
          <div className="security-callout"><div><LockKeyhole size={19} /></div><span><strong>Your account is protected</strong><small>Passwords are securely hashed, and your session uses an HttpOnly cookie.</small></span></div>
          <div className="security-detail"><span><Clock3 size={16} /> Session duration</span><strong>7 days</strong></div>
          <div className="security-detail"><span><ShieldCheck size={16} /> Task visibility</span><strong>Private to you</strong></div>
        </section>
      </div>
      <div className="profile-footnote"><LockKeyhole size={14} /> Your tasks and account details are only accessible to you.</div>
    </div>
  )
}
