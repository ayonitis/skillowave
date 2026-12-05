import { studentKey, type StudentAccount } from '../auth/auth-store'
import { updateStudentRecord } from '../workspace/student-record'
import type { PlannerData } from '../planner/planner-data'
import { DemoSettings } from '../workspace/DemoSettings'
import { canLeaveWorkspaceDraft } from '../workspace/unsaved-draft'
import { loadPlannerData, plannerStorageKey } from '../planner/planner-storage'
import { weeklyWorkload, workspaceStudent } from './demo-summary'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { MentorPage } from '../mentor/MentorPage'
import type { MentorHandoff } from '../mentor/mentor-history'
import { PassportPage } from '../passport/PassportPage'
import { passportProjects, passportSkills } from '../passport/passport-data'
import type { Passport } from '../passport/passport-data'
import { loadPassport, passportStorageKey, savePassport } from '../passport/passport-storage'
import { PlannerPage } from '../planner/PlannerPage'
import { isRoadmapDate, type RoadmapHandoff } from '../planner/roadmap-planning'
import { RoadmapPage } from '../roadmap/RoadmapPage'
import { careerRoles, type RoadmapActivity } from '../roadmap/roadmap-catalog'
import { assessSkills, loadRoadmap, recentEvidence, roadmapStorageKey, updateRoadmapProgress } from '../roadmap/roadmap-state'
import { ProjectsPage } from '../projects/ProjectsPage'
import { getProgress, loadProjectActivity, projectActivityStorageKey, updateProjectActivity, type ProjectProgress } from '../projects/project-state'
import { jobsPath } from '../recruitment/jobs'
import { RecruitmentPage, recruitmentPathFromLocation } from '../recruitment/RecruitmentPage'
import { DashboardOverview } from './DashboardOverview'
import { DashboardShell } from './DashboardShell'
import { workspacePages, type WorkspacePage } from './data'

import { discoverySettingsPath as discoveryPath, invitationsPath, refreshDiscoveryProfile } from '../discovery/discovery-store'

const DiscoverySettings = lazy(() => import('../discovery/DiscoverySettings').then(module => ({ default: module.DiscoverySettings })))
const StudentInvitations = lazy(() => import('../discovery/StudentInvitations').then(module => ({ default: module.StudentInvitations })))

const workspaceRoutes = ['dashboard', 'planner', 'mentor', 'projects', 'passport', 'roadmap', 'settings'] as const
type RoutedPage = (typeof workspaceRoutes)[number] | 'portfolio' | 'jobs' | 'invitations'

const projectsPath = import.meta.env.BASE_URL + 'projects'
const cvPath = import.meta.env.BASE_URL + 'passport/cv'

export function workspacePageFromPath(path: string) {
  const clean = path.replace(/\/$/, '')
  if (clean === discoveryPath) return 'settings' as const
  if (clean === invitationsPath) return 'invitations' as const
  if (clean === cvPath) return 'portfolio' as const
  if (recruitmentPathFromLocation(clean)) return 'jobs' as const
  if (clean.startsWith(projectsPath + '/')) return 'projects'
  return workspaceRoutes.find(page => import.meta.env.BASE_URL + page === clean)
}

function projectIdFromPath(path: string) {
  if (path.startsWith(projectsPath + '/')) return path.slice(projectsPath.length + 1).replace(/\/$/, '') || undefined
}

export function DashboardPage({ initialPage, account, onSignOut }: { initialPage: RoutedPage; account: StudentAccount; onSignOut: () => void }) {
  const [page, setPage] = useState<WorkspacePage>(initialPage)
  const currentPath = useRef(window.location.pathname + window.location.search + window.location.hash)
  const [planner, setPlanner] = useState(loadPlannerData)
  const [projectId, setProjectId] = useState(() => projectIdFromPath(window.location.pathname))
  const [handoff, setHandoff] = useState<MentorHandoff | null>(null)
  const [activity, setActivity] = useState(loadProjectActivity)
  const [saveError, setSaveError] = useState('')
  const [workspacePath, setWorkspacePath] = useState(window.location.pathname)
  const [privacyRequest, setPrivacyRequest] = useState(0)
  const [passport, setPassport] = useState<Passport>(loadPassport)
  const passportFromOtherTab = useRef<Passport | null>(null)
  const [roadmap, setRoadmap] = useState(loadRoadmap)
  const [planHandoff, setPlanHandoff] = useState<RoadmapHandoff | null>(null)
  const [scheduled, setScheduled] = useState<Record<string, string>>({})
  const role = careerRoles.find(item => item.id === roadmap.roleId) ?? careerRoles[0]
  const student = workspaceStudent(passport.profile)
  const campus = getProgress(activity, 'campus-navigation')
  const workload = weeklyWorkload(planner, ['Submitted', 'Feedback received', 'Completed'].includes(campus.status))
  const evidenceProjects = passportProjects(activity)
  const skills = passportSkills(evidenceProjects, passport.skills)
  const assessments = assessSkills(role, skills, evidenceProjects)
  const progress = roadmap.progress[role.id] ?? {}
  const allActivities = role.stages.flatMap(stage => stage.activities)
  const roadmapSummary = {
    role: role.title,
    completed: allActivities.filter(item => progress[item.id] === 'Completed').length,
    total: allActivities.length,
    demonstrated: assessments.filter(item => item.status === 'Demonstrated').map(item => item.skill.name),
    developing: assessments.filter(item => item.status === 'Developing').map(item => item.skill.name),
    next: assessments.find(item => item.status === 'To develop' && item.skill.priority === 'Core')?.skill.name,
  }
  const evidence = {
    projects: evidenceProjects.filter(entry => entry.progress.status === 'Completed').length,
    skills: skills.filter(skill => skill.status === 'Demonstrated').length,
  }

  useEffect(() => {
    if (passportFromOtherTab.current === passport) {
      passportFromOtherTab.current = null
      return
    }
    savePassport(passport)
  }, [passport])

  useEffect(() => {
    function syncPassport(event: StorageEvent) {
      if (event.storageArea !== localStorage || (event.key !== studentKey(passportStorageKey) && event.key !== null)) return
      const latest = loadPassport()
      passportFromOtherTab.current = latest
      setPassport(latest)
    }
    window.addEventListener('storage', syncPassport)
    return () => window.removeEventListener('storage', syncPassport)
  }, [])
  useEffect(() => {
    function syncLearning(event: StorageEvent) {
      if (event.storageArea !== localStorage) return
      if (event.key === studentKey(plannerStorageKey) || event.key === null) setPlanner(loadPlannerData())
      if (event.key === studentKey(projectActivityStorageKey) || event.key === null) setActivity(loadProjectActivity())
      if (event.key === studentKey(roadmapStorageKey) || event.key === null) setRoadmap(loadRoadmap())
    }
    function restoreLearning(event: PageTransitionEvent) {
      if (!event.persisted) return
      setPlanner(loadPlannerData())
      setActivity(loadProjectActivity())
      setRoadmap(loadRoadmap())
    }
    window.addEventListener('storage', syncLearning)
    window.addEventListener('pageshow', restoreLearning)
    return () => {
      window.removeEventListener('storage', syncLearning)
      window.removeEventListener('pageshow', restoreLearning)
    }
  }, [])
  useEffect(() => {
    void Promise.resolve().then(() => refreshDiscoveryProfile(account.id)).catch(() => {
      // The settings screen reports storage failures on explicit save.
    })
  }, [passport, activity, account.id])

  useEffect(() => {
    function restoreRoute() {
      if (!canLeaveWorkspaceDraft()) {
        window.history.pushState(null, '', currentPath.current)
        return
      }
      currentPath.current = window.location.pathname + window.location.search + window.location.hash
      document.querySelectorAll<HTMLDialogElement>('.workspace-shell dialog[open]').forEach(dialog => dialog.close())
      setPage(workspacePageFromPath(window.location.pathname) ?? 'dashboard')
      setProjectId(projectIdFromPath(window.location.pathname))
      setWorkspacePath(window.location.pathname)
    }
    window.addEventListener('popstate', restoreRoute)
    return () => window.removeEventListener('popstate', restoreRoute)
  }, [])

  useEffect(() => {
    const title = workspacePath.replace(/\/$/, '') === discoveryPath
      ? 'Talent Discovery' : workspacePages.find(item => item.id === page)?.label ?? 'Dashboard'
    document.title = title + ' · Skillowave'
  }, [page, workspacePath])

  function navigate(nextPage: WorkspacePage, detail?: string) {
    const routed = workspaceRoutes.find(item => item === nextPage) ?? 'dashboard'
    const id = routed === 'projects' ? detail : undefined
    const path = nextPage === 'jobs' ? jobsPath : nextPage === 'portfolio' ? cvPath
      : nextPage === 'invitations' ? invitationsPath : nextPage === 'settings' && detail === 'discovery' ? discoveryPath : import.meta.env.BASE_URL + routed + (id ? '/' + id : '')
    if (window.location.pathname.replace(/\/$/, '') !== path) {
      if (!canLeaveWorkspaceDraft()) return false
      window.history.pushState(null, '', path)
      currentPath.current = path
    }
    setPage(nextPage)
    setProjectId(id)
    setWorkspacePath(path)
    requestAnimationFrame(() => document.getElementById('workspace-main')?.focus())
    return true
  }

  function askMentor(prompt: string, mode: NonNullable<MentorHandoff['mode']>) {
    if (navigate('mentor')) setHandoff({ id: crypto.randomUUID(), prompt, mode })
  }

  function scheduleActivity(activity: RoadmapActivity, date: string) {
    if (!isRoadmapDate(date) || !navigate('planner')) return false
    setPlanHandoff({ activityId: activity.id, title: activity.title, objective: activity.description, date, minutes: Math.round(activity.hours * 60) })
    return true
  }

  async function updateProject(id: string, update: (item: ProjectProgress) => ProjectProgress) {
    setSaveError('')
    try {
      setActivity(await updateProjectActivity(account.id, id, update))
      return true
    } catch {
      setSaveError('Project changes could not be saved. Check browser storage and try again.')
      return false
    }
  }

  async function updatePlanner(update: (current: PlannerData) => PlannerData) {
    setSaveError('')
    try {
      setPlanner(await updateStudentRecord(account.id, plannerStorageKey, loadPlannerData, update))
      return true
    } catch {
      setSaveError('Planner changes could not be saved. Check browser storage and try again.')
      return false
    }
  }

  async function updateRoadmap(update: (current: ReturnType<typeof loadRoadmap>) => ReturnType<typeof loadRoadmap>) {
    setSaveError('')
    try {
      setRoadmap(await updateStudentRecord(account.id, roadmapStorageKey, loadRoadmap, update))
    } catch {
      setSaveError('Roadmap changes could not be saved. Check browser storage and try again.')
    }
  }

  return (
    <DashboardShell onSignOut={onSignOut} page={page} onNavigate={navigate} student={student}
      notifications={workload.filter(item => (item.kind === 'Exam' || item.kind === 'Project deadline' || item.priority === 'High') && !item.completed)
        .slice(0, 3).map(item => ({ id: item.kind + ':' + item.id, title: item.title, detail: item.course + ' · ' + item.due }))}>
      {saveError && <p className="workspace-placeholder" role="alert">{saveError}</p>}
      <div hidden={page !== 'dashboard'}>
        <DashboardOverview roadmap={roadmapSummary} evidence={evidence} onNavigate={navigate} onOpenProject={() => navigate('projects', 'campus-navigation')} projectActivity={campus} student={student} workload={workload}
          onCompleteTask={(kind, id, completed) => updatePlanner(previous => ({
            ...previous, [kind]: previous[kind].map(item => item.id === id ? { ...item, completed } : item),
          }))} />
      </div>
      <div hidden={page !== 'planner'}>
        <PlannerPage data={planner} setData={updatePlanner} onExploreProjects={() => navigate('projects', 'course-registration')} onAskMentor={prompt => askMentor(prompt, 'learning')}
          handoff={planHandoff} onHandoffConsumed={() => setPlanHandoff(null)} onScheduleChange={setScheduled} />
      </div>
      <div hidden={page !== 'mentor'}>
        <MentorPage student={student} planner={planner} visible={page === 'mentor'} onOpenProject={id => navigate('projects', id)} careerTarget={role.title} handoff={handoff} onOpenPassport={() => navigate('passport')} />
      </div>
      <div hidden={page !== 'projects'}>
        <ProjectsPage projectId={projectId} activity={activity} onUpdate={updateProject}
          onOpen={id => navigate('projects', id)} onAskMentor={askMentor} onOpenPassport={() => navigate('passport')} />
      </div>
      <div hidden={page !== 'passport' && page !== 'portfolio'}>
        <PassportPage passport={passport} activity={activity} privacyRequest={privacyRequest} showCv={page === 'portfolio'} onUpdate={setPassport}
          onOpenProject={id => navigate('projects', id)} onOpenPassport={() => navigate('passport')} onOpenCv={() => navigate('portfolio')}
          onAskMentor={prompt => askMentor(prompt, 'career')} />
      </div>
      {page === 'roadmap' && (
        <RoadmapPage role={role} assessments={assessments} progress={progress} scheduled={scheduled}
          newEvidence={recentEvidence(evidenceProjects)} onRoleChange={id => updateRoadmap(previous => ({ ...previous, roleId: id }))}
          onProgress={(id, status) => updateRoadmap(previous => updateRoadmapProgress(previous, role, id, status))}
          onOpenProject={id => navigate('projects', id)} onOpenPassport={() => navigate('passport')}
          onSchedule={scheduleActivity} onAskMentor={askMentor} />
      )}
      {page === 'jobs' && <RecruitmentPage key={workspacePath} path={workspacePath} account={account} skills={skills} passport={passport} />}
      {page === 'invitations' && <Suspense fallback={<p role="status">Loading invitations…</p>}><StudentInvitations /></Suspense>}
      {page === 'settings' && (
        workspacePath.replace(/\/$/, '') === discoveryPath
          ? <Suspense fallback={<p role="status">Loading discovery settings…</p>}><DiscoverySettings accountId={account.id} passport={passport} activity={activity} /></Suspense>
          : <DemoSettings accountId={account.id} onOpenDiscovery={() => navigate('settings', 'discovery')} onOpenPrivacy={() => {
            if (navigate('passport')) setPrivacyRequest(previous => previous + 1)
          }} />
      )}
    </DashboardShell>
  )
}
