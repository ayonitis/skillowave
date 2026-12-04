import { useEffect, useState } from 'react'
import { MentorPage } from '../mentor/MentorPage'
import type { MentorHandoff } from '../mentor/mentor-history'
import { PassportPage } from '../passport/PassportPage'
import { passportProjects, passportSkills } from '../passport/passport-data'
import type { Passport } from '../passport/passport-data'
import { loadPassport, savePassport } from '../passport/passport-storage'
import { PlannerPage } from '../planner/PlannerPage'
import { ProjectsPage } from '../projects/ProjectsPage'
import { getProgress, loadProjectActivity, saveProjectActivity, type ProjectProgress } from '../projects/project-state'
import { DashboardOverview } from './DashboardOverview'
import { DashboardShell } from './DashboardShell'
import { workspacePages, type WorkspacePage } from './data'

const planned: Record<Exclude<WorkspacePage, 'dashboard' | 'planner' | 'mentor' | 'projects' | 'passport' | 'portfolio'>, string> = {
  roadmap: 'See how your learning and project work fit the skills your target role needs.',
  settings: 'Manage your workspace preferences and sharing choices.',
}

const workspaceRoutes = ['dashboard', 'planner', 'mentor', 'projects', 'passport'] as const
type RoutedPage = (typeof workspaceRoutes)[number] | 'portfolio'

const projectsPath = import.meta.env.BASE_URL + 'projects'
const cvPath = import.meta.env.BASE_URL + 'passport/cv'

export function workspacePageFromPath(path: string) {
  const clean = path.replace(/\/$/, '')
  if (clean === cvPath) return 'portfolio' as const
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
  const [passport, setPassport] = useState<Passport>(loadPassport)
  const evidenceProjects = passportProjects(activity)
  const evidence = {
    projects: evidenceProjects.filter(entry => entry.progress.status === 'Completed').length,
    skills: passportSkills(evidenceProjects, passport.skills).filter(skill => skill.status === 'Demonstrated').length,
  }

  useEffect(() => savePassport(passport), [passport])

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
    const path = nextPage === 'portfolio' ? cvPath : import.meta.env.BASE_URL + routed + (id ? '/' + id : '')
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
        <DashboardOverview evidence={evidence} onNavigate={navigate} onOpenProject={() => navigate('projects', 'campus-navigation')} projectActivity={getProgress(activity, 'campus-navigation')} />
      </div>
      <div hidden={page !== 'planner'}>
        <PlannerPage onExploreProjects={() => navigate('projects', 'course-registration')} onAskMentor={prompt => askMentor(prompt, 'learning')} />
      </div>
      <div hidden={page !== 'mentor'}>
        <MentorPage handoff={handoff} onOpenPassport={() => navigate('passport')} />
      </div>
      <div hidden={page !== 'projects'}>
        <ProjectsPage projectId={projectId} activity={activity} onUpdate={updateProject}
          onOpen={id => navigate('projects', id)} onAskMentor={askMentor} onOpenPassport={() => navigate('passport')} />
      </div>
      <div hidden={page !== 'passport' && page !== 'portfolio'}>
        <PassportPage passport={passport} activity={activity} showCv={page === 'portfolio'} onUpdate={setPassport}
          onOpenProject={id => navigate('projects', id)} onOpenPassport={() => navigate('passport')} onOpenCv={() => navigate('portfolio')}
          onAskMentor={prompt => askMentor(prompt, 'career')} />
      </div>
      {page !== 'dashboard' && page !== 'planner' && page !== 'mentor' && page !== 'projects' && page !== 'passport' && page !== 'portfolio' && (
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
