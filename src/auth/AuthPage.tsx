import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Building2, ClipboardList, GraduationCap } from 'lucide-react'
import { login, registerCompany, registerStudent, startDemoStudent, type Account } from './auth-store'
import './auth.css'

type Screen = 'login' | 'student-login' | 'company-login' | 'register' | 'student-demo' | 'student' | 'company'

const options = [
  { path: 'start/student', label: "I'm a Student", action: 'Continue as Student', icon: GraduationCap, description: 'Explore learning tools, build projects, develop skills, and prepare for your career.' },
  { path: 'login/company', label: "I'm a Company Recruiter", action: 'Continue as Recruiter', icon: Building2, description: 'Explore company profiles, job recruitment, applicants, and student talent.' },
] as const

const headings: Record<Screen, string> = {
  login: 'Welcome back',
  'student-login': 'Student login',
  'company-login': 'Company login',
  register: 'Choose your role',
  'student-demo': 'Explore the student demo',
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

function authLink(path: string) {
  const next = new URLSearchParams(window.location.search).get('next')
  return import.meta.env.BASE_URL + path + (next ? '?' + new URLSearchParams({ next }) : '')
}

export function AuthPage({ screen, canRegisterStudent, onAuthenticated }: { screen: Screen; canRegisterStudent: boolean; onAuthenticated: (account: Account) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submitting = useRef(false)
  const loginRole = screen === 'student-login' ? 'student' : screen === 'company-login' ? 'company' : undefined
  const isLogin = screen === 'login' || loginRole !== undefined
  const isCompany = screen === 'company'
  const isStudentDemo = screen === 'student-demo'
  const accountLink = loginRole === 'company' ? 'register/company'
    : loginRole === 'student' && canRegisterStudent ? 'register/student' : 'start'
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
      if (isLogin) return login(email, password, loginRole)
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
          {isStudentDemo
            ? <a className="auth-text-link" href={authLink('start')}>Choose a different role</a>
            : <a className="auth-text-link" href={authLink(isLogin ? accountLink : isCompany ? 'login/company' : screen === 'student' ? 'login/student' : 'login')}>
                {isLogin ? accountLink === 'start' ? 'Choose a role' : 'Create an account' : 'Log in'}
              </a>}
        </div>
      </header>
      <main className={'auth-page' + (screen === 'register' || isCompany ? ' auth-selection' : '')}>
        <header className="auth-intro">
          <p className="auth-kicker">Skillowave demo</p>
          <h1>{headings[screen]}</h1>
          <p>{isLogin ? 'Use the email and demo password you created in this browser.' : (screen === 'register' ? 'Start in the workspace that matches what you want to do.' : isStudentDemo ? 'Try Skillowave with Maya Rahman’s existing demonstration account.' : 'Use fictional details and a demo password. This account is stored in this browser.')}</p>
        </header>
        {screen === 'register' ? (
          <ul className="auth-options" role="list">
            {options.map(({ path, label, action, icon: Icon, description }) => (
              <li key={path}>
                <a className="auth-option" href={authLink(path)}>
                  <Icon size={24} aria-hidden="true" />
                  <h2>{label}</h2>
                  <p>{description}</p>
                  <span>{action} <ArrowRight size={17} aria-hidden="true" /></span>
                </a>
              </li>
            ))}
          </ul>
        ) : isStudentDemo ? (
          <section className="auth-panel" aria-labelledby="maya-demo-heading">
            <h2 id="maya-demo-heading">Maya Rahman</h2>
            <p className="auth-hint">Explore her sample projects, Career Roadmap, and Career Passport. Sign out when you’re ready to create your own student account.</p>
            <div className="auth-demo">
              {error && <p className="auth-error" role="alert">{error}</p>}
              <button type="button" className="button button-primary" disabled={busy} onClick={() => void authenticate(startDemoStudent)}>Enter Maya's demo</button>
            </div>
          </section>
        ) : (
          <div className={isCompany ? "auth-company-layout" : undefined}>
            {loginRole === 'company' && (
              <section className="auth-recruiter-demo" aria-label="Recruiter demo">
                <button type="button" className="button button-primary compact" disabled={busy} onClick={() => void authenticate(
                  () => import('./demo-company').then(module => module.enterDemoCompany()),
                )}>Start Demo — XYZ Company</button>
                <p>Explore Skillowave as a recruiter using a preloaded demo company account. No registration required.</p>
              </section>
            )}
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
              {screen === 'login' ? (
                <div className="auth-demo">
                  <p>Try the existing student workspace with fictional data.</p>
                  <button type="button" className="button button-secondary" disabled={busy} onClick={() => void authenticate(startDemoStudent)}>Open student demo</button>
                </div>
              ) : isLogin && accountLink !== 'start' ? (
                <p className="auth-alternate"><a className="auth-text-link" href={authLink(accountLink)}>
                  {loginRole === 'company' ? 'Create a company account' : 'Create a student account'}
                </a></p>
              ) : !isLogin && <p className="auth-alternate"><a className="auth-text-link" href={authLink('start')}>Choose a different role</a></p>}
            </div>
            {isCompany && <VerificationChecklist />}
          </div>
        )}
      </main>
    </>
  )
}
