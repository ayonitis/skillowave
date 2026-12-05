import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Building2, ClipboardList, Copy, GraduationCap } from 'lucide-react'
import { login, registerCompany, registerStudent, startDemoStudent, type Account } from './auth-store'
import './auth.css'

type Screen = 'login' | 'register' | 'student' | 'company'

const options = [
  { id: 'student', label: 'Student', icon: GraduationCap, description: 'Build skills through projects, document your work in a Career Passport, and explore career opportunities.' },
  { id: 'company', label: 'Company / Recruiter', icon: Building2, description: 'Create a company presence and explore the recruitment workspace. Publishing opportunities and managing applicants are planned.' },
] as const

const headings: Record<Screen, string> = {
  login: 'Welcome back',
  register: 'Choose your account type',
  student: 'Create a student account',
  company: 'Create a company account',
}

function VerificationChecklist() {
  return (
    <aside className="auth-verification" aria-labelledby="auth-verification-title">
      <ClipboardList size={24} aria-hidden="true" />
      <h2 id="auth-verification-title">Requirements for a Verified Company</h2>
      <ol>
        <li>Company website</li>
        <li>Official company LinkedIn</li>
        <li>Recruiter's full name</li>
        <li>Recruiter's source of contact</li>
        <li>Recruiter's social media profile</li>
      </ol>
      <p>These details are required to obtain Verified Company status. You can register and access the Skillowave company portal without providing them during this demo.</p>
    </aside>
  )
}

function CompanyDemoCard() {
  const email = 'rajumia@gmail.com'
  const password = '@rajumia123'
  const [notice, setNotice] = useState('')

  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setNotice(label + ' copied.')
    } catch {
      setNotice('Select the ' + label.toLowerCase() + ' text to copy it.')
    }
  }

  return (
    <aside className="auth-company-demo" aria-labelledby="auth-company-demo-title">
      <h2 id="auth-company-demo-title">Here's a demo company account:</h2>
      <dl>
        <div><dt>Company:</dt><dd>ABC Limited</dd></div>
        <div><dt>Recruiter:</dt><dd>Raju Mia</dd></div>
        <div>
          <dt>Email:</dt>
          <dd><a className="auth-text-link" href={'mailto:' + email}>{email}</a></dd>
          <button type="button" aria-label="Copy email" title="Copy email" onClick={() => void copy('Email', email)}><Copy size={16} aria-hidden="true" /></button>
        </div>
        <div>
          <dt>Password:</dt>
          <dd><code>{password}</code></dd>
          <button type="button" aria-label="Copy password" title="Copy password" onClick={() => void copy('Password', password)}><Copy size={16} aria-hidden="true" /></button>
        </div>
      </dl>
      <p role="status">{notice}</p>
    </aside>
  )
}

function authLink(path: string) {
  const next = new URLSearchParams(window.location.search).get('next')
  return import.meta.env.BASE_URL + path + (next ? '?' + new URLSearchParams({ next }) : '')
}

export function AuthPage({ screen, onAuthenticated }: { screen: Screen; onAuthenticated: (account: Account) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submitting = useRef(false)
  const isLogin = screen === 'login'
  const isCompany = screen === 'company'
  useEffect(() => { document.title = headings[screen] + ' · Skillowave' }, [screen])

  async function authenticate(action: () => Account | Promise<Account>) {
    if (submitting.current) return
    submitting.current = true
    setBusy(true)
    setError('')
    try {
      onAuthenticated(await action())
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The demo account could not be opened. Please try again.')
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const value = (name: string) => String(fields.get(name) ?? '').trim()
    const email = value('email')
    const password = String(fields.get('password') ?? '')
    void authenticate(() => {
      if (isLogin) return login(email, password)
      if (isCompany) return registerCompany({
        companyName: value('companyName'), username: value('username'), email, password,
      })
      return registerStudent({ name: value('name'), email, password })
    })
  }

  return (
    <>
      <header className="site-header">
        <div className="shell auth-bar">
          <a className="wordmark" href={import.meta.env.BASE_URL}>
            <img src={import.meta.env.BASE_URL + 'skillowave.svg'} width="38" height="38" alt="" />
            Skillowave
          </a>
          <a className="auth-text-link" href={authLink(isLogin ? 'register' : 'login')}>{isLogin ? 'Create an account' : 'Log in'}</a>
        </div>
      </header>
      <main className={'auth-page' + (screen === 'register' || isCompany ? ' auth-selection' : isLogin ? ' auth-login' : '')}>
        <header className="auth-intro">
          <p className="auth-kicker">Skillowave demo</p>
          <h1>{headings[screen]}</h1>
          <p>{isLogin ? 'Use the email and demo password you created in this browser.' : screen === 'register' ? 'Start in the workspace that matches what you want to do.' : 'Use fictional details and a demo password. This account is stored in this browser.'}</p>
        </header>
        {screen === 'register' ? (
          <ul className="auth-options" role="list">
            {options.map(({ id, label, icon: Icon, description }) => (
              <li key={id}>
                <a className="auth-option" href={authLink('register/' + id)}>
                  <Icon size={24} aria-hidden="true" />
                  <h2>{label}</h2>
                  <p>{description}</p>
                  <span>Continue as {id === 'company' ? 'a company' : 'a student'} <ArrowRight size={17} aria-hidden="true" /></span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <div className={isLogin ? "auth-login-layout" : isCompany ? "auth-company-layout" : undefined}>
            <div className="auth-panel">
              <form onSubmit={submit} className="auth-form">
                {screen === 'student' && <label>Full name<input name="name" type="text" autoComplete="name" required maxLength={120} /></label>}
                {isCompany && <label>Company name<input name="companyName" type="text" autoComplete="organization" required maxLength={120} /></label>}
                {isCompany && <label>Account username<input name="username" type="text" required maxLength={120} autoCapitalize="none" spellCheck={false} /></label>}
                <label>{isCompany ? 'Official email address' : 'Email address'}<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
                <label>Password<input name="password" type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} required minLength={isLogin ? undefined : 8} maxLength={128} aria-describedby={isLogin ? undefined : 'auth-password-hint'} /></label>
                {!isLogin && <p className="auth-hint" id="auth-password-hint">Use at least 8 characters and a password you don’t use elsewhere.</p>}
                {error && <p className="auth-error" role="alert">{error}</p>}
                <button type="submit" className="button button-primary" disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Log in' : isCompany ? 'Create company account' : 'Create demo account'}</button>
              </form>
              {isLogin ? (
                <div className="auth-demo">
                  <p>Try the existing student workspace with fictional data.</p>
                  <button type="button" className="button button-secondary" disabled={busy} onClick={() => void authenticate(startDemoStudent)}>Open student demo</button>
                </div>
              ) : <p className="auth-alternate"><a className="auth-text-link" href={authLink('register')}>Choose a different account type</a></p>}
            </div>
            {isCompany && <VerificationChecklist />}
            {isLogin && <CompanyDemoCard />}
          </div>
        )}
      </main>
    </>
  )
}
