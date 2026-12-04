import { useState } from 'react'
import { DashboardOverview } from './DashboardOverview'
import { DashboardShell } from './DashboardShell'
import { workspacePages, type WorkspacePage } from './data'

const planned: Record<Exclude<WorkspacePage, 'dashboard'>, string> = {
  planner: 'Plan study time around your courses, assignments, and exams.',
  mentor: 'Get guidance based on what you’re learning and the skills you want to develop.',
  projects: 'Explore practical projects and choose one that builds on your coursework.',
  roadmap: 'See how your learning and project work fit the skills your target role needs.',
  passport: 'Gather project work, feedback, and evidence in a profile you control.',
  portfolio: 'Choose examples of your work to include in your CV and portfolio.',
  settings: 'Manage your workspace preferences and sharing choices.',
}

export function DashboardPage() {
  const [page, setPage] = useState<WorkspacePage>('dashboard')

  function navigate(nextPage: WorkspacePage) {
    setPage(nextPage)
    requestAnimationFrame(() => document.getElementById('workspace-main')?.focus())
  }

  return (
    <DashboardShell page={page} onNavigate={navigate}>
      <div hidden={page !== 'dashboard'}>
        <DashboardOverview onNavigate={navigate} />
      </div>
      {page !== 'dashboard' && (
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
