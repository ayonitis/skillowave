import { useEffect, useState } from 'react'
import { MentorPage } from '../mentor/MentorPage'
import type { MentorHandoff } from '../mentor/mentor-history'
import { PlannerPage } from '../planner/PlannerPage'
import { ProjectsPage } from '../projects/ProjectsPage'
import { getProgress, loadProjectActivity, saveProjectActivity, type ProjectProgress } from '../projects/project-state'
import { DashboardOverview } from './DashboardOverview'
import { DashboardShell } from './DashboardShell'
import { workspacePages, type WorkspacePage } from './data'

const planned: Record<Exclude<WorkspacePage, 'dashboard' | 'planner' | 'mentor' | 'projects'>, string> = {
  roadmap: 'See how your learning and project work fit the skills your target role needs.',
  passport: 'Gather project work, feedback, and evidence in a profile you control.',
  portfolio: 'Choose examples of your work to include in your CV and portfolio.',
  settings: 'Manage your workspace preferences and sharing choices.',
}

const workspaceRoutes = ['dashboard', 'planner', 'mentor', 'projects'] as const
type RoutedPage = (typeof workspaceRoutes)[number]

const projectsPath = import.meta.env.BASE_URL + 'projects'

export function workspacePageFromPath(path: string) {
  const clean = path.replace(/\/$/, '')
  if (clean.startsWith(projectsPath + '/')) return 'projects'
  return workspaceRoutes.find(page => import.meta.env.BASE_URL + page === clean)
}

function projectIdFromPath(path: string) {
  if (path.startsWith(projectsPath + '/')) return path.slice(projectsPath.length + 1).replace(/\/$/, '') || undefined
}

export function DashboardPage({ initialPage }: { initialPage: RoutedPage }) {
  const [page, setPage] = useState<WorkspacePage>(initialPage)
  const [projectId, setProjectId] = useState(() => projectIdFromPath(window.location.pathname))
  const [handoff, setHandoff] = useState<MentorHandoff | null>(null)
  const [activity, setActivity] = useState(loadProjectActivity)

  useEffect(() => saveProjectActivity(activity), [activity])

  useEffect(() => {
    function restoreRoute() {
      document.querySelectorAll<HTMLDialogElement>('.workspace-shell dialog[open]').forEach(dialog => dialog.close())
      setPage(workspacePageFromPath(window.location.pathname) ?? 'dashboard')
      setProjectId(projectIdFromPath(window.location.pathname))
    }
    window.addEventListener('popstate', restoreRoute)
    return () => window.removeEventListener('popstate', restoreRoute)
  }, [])

  useEffect(() => {
    document.title = (workspacePages.find(item => item.id === page)?.label ?? 'Dashboard') + ' · Skillowave'
  }, [page])

  function navigate(nextPage: WorkspacePage, nextProjectId?: string) {
    const routed = workspaceRoutes.find(item => item === nextPage) ?? 'dashboard'
    const id = routed === 'projects' ? nextProjectId : undefined
    const path = import.meta.env.BASE_URL + routed + (id ? '/' + id : '')
    if (window.location.pathname.replace(/\/$/, '') !== path) window.history.pushState(null, '', path)
    setPage(nextPage)
    setProjectId(id)
    requestAnimationFrame(() => document.getElementById('workspace-main')?.focus())
  }

  function askMentor(prompt: string, mode: NonNullable<MentorHandoff['mode']>) {
    setHandoff({ id: crypto.randomUUID(), prompt, mode })
    navigate('mentor')
  }

  function updateProject(id: string, update: (item: ProjectProgress) => ProjectProgress) {
    setActivity(previous => ({ ...previous, [id]: update(getProgress(previous, id)) }))
  }

  return (
    <DashboardShell page={page} onNavigate={navigate}>
      <div hidden={page !== 'dashboard'}>
        <DashboardOverview onNavigate={navigate} onOpenProject={() => navigate('projects', 'campus-navigation')} projectActivity={getProgress(activity, 'campus-navigation')} />
      </div>
      <div hidden={page !== 'planner'}>
        <PlannerPage onExploreProjects={() => navigate('projects', 'course-registration')} onAskMentor={prompt => askMentor(prompt, 'learning')} />
      </div>
      <div hidden={page !== 'mentor'}>
        <MentorPage handoff={handoff} />
      </div>
      <div hidden={page !== 'projects'}>
        <ProjectsPage projectId={projectId} activity={activity} onUpdate={updateProject}
          onOpen={id => navigate('projects', id)} onAskMentor={askMentor} />
      </div>
      {page !== 'dashboard' && page !== 'planner' && page !== 'mentor' && page !== 'projects' && (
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
