import { lazy, Suspense } from 'react'
import { canLeaveWorkspaceDraft, permitAuthNavigation } from './workspace/unsaved-draft'
import { activeAccount, demoStudentId, scopeStudentStorage, sessionKey, signOut, type Account } from './auth/auth-store'
import { demoCompanyId } from './auth/demo-company-data'
import { AuthPage } from './auth/AuthPage'
import { DashboardPage, workspacePageFromPath } from './dashboard/DashboardPage'
import { jobsPath } from './recruitment/jobs'
import { LandingPage } from './LandingPage'

const CompanyPortal = lazy(() => import('./company/CompanyPortal').then(module => ({ default: module.CompanyPortal })))

const base = import.meta.env.BASE_URL
const companyPath = base + 'company'
const authentication = {
  [base + 'login']: 'login',
  [base + 'login/student']: 'student-login',
  [base + 'login/company']: 'company-login',
  [base + 'start']: 'register',
  [base + 'start/student']: 'student-demo',
  [base + 'register']: 'register',
  [base + 'register/student']: 'student',
  [base + 'register/company']: 'company',
} as const

const finishedDemoKey = 'skillowave.student-demo-exited'
const home = (account: Account) => account.role === 'student' ? base + 'dashboard' : companyPath
const isCompanyPath = (path: string) => path === companyPath || path.startsWith(companyPath + '/')

export function resolveApplication() {
  const path = window.location.pathname.replace(/\/$/, '')
  const next = new URLSearchParams(window.location.search).get('next') ?? ''
  const oldIndustryPath = base + 'industry'
  if (path === oldIndustryPath || path.startsWith(oldIndustryPath + '/')) {
    window.location.replace(jobsPath)
    return null
  }
  const studentRoute = workspacePageFromPath(path)
  const companyRoute = isCompanyPath(path)
  const account = activeAccount()
  const screen = authentication[path]

  function enter(user: Account) {
    if (user.id === demoCompanyId || !next.startsWith('/') || next.startsWith('//')) {
      window.location.replace(home(user))
      return
    }
    let destination: URL
    try {
      destination = new URL(next, window.location.origin)
    } catch {
      window.location.replace(home(user))
      return
    }
    const requested = destination.origin === window.location.origin && (user.role === 'company'
      ? isCompanyPath(destination.pathname) : !!workspacePageFromPath(destination.pathname))
    window.location.replace(requested ? destination.pathname + destination.search + destination.hash : home(user))
  }

  if (screen) {
    if (account) {
      window.location.replace(home(account))
      return null
    }
    const canRegisterStudent = sessionStorage.getItem(finishedDemoKey) === 'true'
    if (screen === 'student' && !canRegisterStudent) {
      window.location.replace(base + 'start/student' + window.location.search)
      return null
    }
    return <AuthPage screen={screen} canRegisterStudent={canRegisterStudent} onAuthenticated={enter} />
  }

  if (studentRoute || companyRoute) {
    if (!account) {
      window.location.replace(base + (companyRoute ? 'login/company' : 'login') + '?next=' + encodeURIComponent(window.location.pathname + window.location.search + window.location.hash))
      return null
    }
    if ((studentRoute && account.role !== 'student') || (companyRoute && account.role !== 'company')) {
      window.location.replace(home(account))
      return null
    }
    window.addEventListener('storage', event => {
      if (event.storageArea === localStorage && (event.key === sessionKey || event.key === null)) {
        permitAuthNavigation()
        window.location.reload()
      }
    })
    window.addEventListener('pageshow', event => {
      if (event.persisted && activeAccount()?.id !== account.id) {
        permitAuthNavigation()
        window.location.reload()
      }
    })
    const leave = () => {
      if (!canLeaveWorkspaceDraft()) return
      if (activeAccount()?.id !== account.id) {
        permitAuthNavigation()
        window.location.reload()
        return
      }
      if (account.id === demoStudentId) sessionStorage.setItem(finishedDemoKey, 'true')
      signOut()
      permitAuthNavigation()
      window.location.replace(base + (account.role === 'student' ? 'login/student' : account.id === demoCompanyId ? 'login/company' : 'login'))
    }
    if (account.role === 'company') return (
      <Suspense fallback={<p role="status">Loading company workspace…</p>}>
        <CompanyPortal account={account} section={path.slice(companyPath.length).replace(/^\//, '')} onSignOut={leave} />
      </Suspense>
    )
    if (studentRoute) {
      scopeStudentStorage(account)
      return <DashboardPage account={account} initialPage={studentRoute} onSignOut={leave} />
    }
  }

  return <LandingPage />
}
