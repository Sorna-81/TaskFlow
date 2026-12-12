import { useState } from 'react'
import { Check, Eye, EyeOff, ListTodo, LockKeyhole, Mail, Sparkles, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { useToast } from '../context/useToast'
import { getErrorMessage } from '../services/api'

export default function LoginPage() {
  const [registering, setRegistering] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { signIn, signUp } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  function update(key, value) {
    setError('')
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (registering) await signUp(form)
      else await signIn({ email: form.email, password: form.password })
      notify(registering ? 'Your account is ready. Let’s get organized!' : 'Welcome back to TaskFlow.')
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <div className="auth-brand"><span className="brand-mark"><ListTodo size={21} strokeWidth={2.5} /></span><span>taskflow<span className="brand-period">.</span></span></div>
        <div className="story-content">
          <div className="story-pill"><Sparkles size={14} /> YOUR SPACE TO DO GREAT WORK</div>
          <h1>Make room for<br /><span>what matters.</span></h1>
          <p>One calm place to plan your work, stay ahead of deadlines, and celebrate the progress you make every day.</p>
          <div className="story-benefits"><div><Check size={15} /> A clearer view of your week</div><div><Check size={15} /> Your priorities, all in one place</div><div><Check size={15} /> More momentum, less mental clutter</div></div>
        </div>
        <div className="story-note"><span className="note-avatars"><i>A</i><i>J</i><i>M</i></span><span>Thoughtful work starts with a plan.</span></div>
        <div className="auth-decoration decoration-one" /><div className="auth-decoration decoration-two" />
      </section>
      <section className="auth-form-side">
        <div className="auth-mobile-brand"><span className="brand-mark"><ListTodo size={20} /></span><strong>taskflow<span className="brand-period">.</span></strong></div>
        <div className="auth-card">
          <div className="auth-heading"><span className="eyebrow">{registering ? 'START YOUR JOURNEY' : 'WELCOME BACK'}</span><h2>{registering ? 'Create your account' : 'Sign in to TaskFlow'}</h2><p>{registering ? 'A more focused day is just around the corner.' : 'Your next great day starts here.'}</p></div>
          <form onSubmit={submit} className="auth-form">
            {registering && <label className="field-label">Full name<div className="auth-input"><UserRound size={17} /><input autoComplete="name" value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="Your name" minLength="2" maxLength="60" required /></div></label>}
            <label className="field-label">Email address<div className="auth-input"><Mail size={17} /><input autoComplete="email" type="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="you@example.com" required /></div></label>
            <label className="field-label">Password<div className="auth-input"><LockKeyhole size={17} /><input autoComplete={registering ? 'new-password' : 'current-password'} type={showPassword ? 'text' : 'password'} value={form.password} onChange={(event) => update('password', event.target.value)} placeholder={registering ? 'At least 8 characters' : 'Enter your password'} minLength="8" maxLength="128" required /><button className="password-toggle" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button type="submit" className="button button-primary auth-submit" disabled={busy}>{busy ? <><span className="button-spinner" />{registering ? 'Creating account…' : 'Signing in…'}</> : registering ? 'Create account' : 'Sign in'}<span aria-hidden="true">→</span></button>
          </form>
          <div className="auth-switch">{registering ? 'Already have an account?' : 'New to TaskFlow?'} <button type="button" onClick={() => { setRegistering((value) => !value); setError('') }}>{registering ? 'Sign in' : 'Create an account'}</button></div>
          <div className="auth-security"><LockKeyhole size={14} /> Your data is private and securely encrypted.</div>
        </div>
        <div className="auth-legal">By continuing, you agree to focus on what matters most.</div>
      </section>
    </main>
  )
}
