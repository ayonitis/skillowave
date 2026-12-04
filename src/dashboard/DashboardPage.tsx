import { useEffect, useState } from 'react'
import { PlannerPage } from '../planner/PlannerPage'
import { DashboardOverview } from './DashboardOverview'
import { DashboardShell } from './DashboardShell'
import { workspacePages, type WorkspacePage } from './data'

const planned: Record<Exclude<WorkspacePage, 'dashboard' | 'planner'>, string> = {
  mentor: 'Get guidance based on what you’re learning and the skills you want to develop.',
  projects: 'Explore practical projects and choose one that builds on your coursework.',
  roadmap: 'See how your learning and project work fit the skills your target role needs.',
  passport: 'Gather project work, feedback, and evidence in a profile you control.',
  portfolio: 'Choose examples of your work to include in your CV and portfolio.',
  settings: 'Manage your workspace preferences and sharing choices.',
}

const dashboardPath = import.meta.env.BASE_URL + 'dashboard'
const plannerPath = import.meta.env.BASE_URL + 'planner'

export function DashboardPage({ initialPage }: { initialPage: 'dashboard' | 'planner' }) {
  const [page, setPage] = useState<WorkspacePage>(initialPage)

  useEffect(() => {
    function restoreRoute() {
      document.querySelectorAll<HTMLDialogElement>('.workspace-shell dialog[open]').forEach(dialog => dialog.close())
      setPage(window.location.pathname.replace(/\/$/, '') === plannerPath ? 'planner' : 'dashboard')
    }
    window.addEventListener('popstate', restoreRoute)
    return () => window.removeEventListener('popstate', restoreRoute)
  }, [])

  useEffect(() => {
    document.title = (workspacePages.find(item => item.id === page)?.label ?? 'Dashboard') + ' · Skillowave'
  }, [page])

  function navigate(nextPage: WorkspacePage) {
    const path = nextPage === 'planner' ? plannerPath : dashboardPath
    if (window.location.pathname.replace(/\/$/, '') !== path) window.history.pushState(null, '', path)
    setPage(nextPage)
    requestAnimationFrame(() => document.getElementById('workspace-main')?.focus())
  }

  return (
    <DashboardShell page={page} onNavigate={navigate}>
      <div hidden={page !== 'dashboard'}>
        <DashboardOverview onNavigate={navigate} />
      </div>
      <div hidden={page !== 'planner'}>
        <PlannerPage onExploreProjects={() => navigate('projects')} />
      </div>
      {page !== 'dashboard' && page !== 'planner' && (
        <section className="workspace-placeholder" aria-labelledby="planned-title">
          <p>Coming soon</p>
          <h1 id="planned-title">{workspacePages.find(({ id }) => id === page)?.label}</h1>
          <p>{planned[page]}</p>
          <button className="button button-secondary" type="button" onClick={() => navigate('dashboard')}>Back to dashboard</button>
        </section>
      )}
    </DashboardShell>
  )
}
