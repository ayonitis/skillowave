import { DemoSettings } from '../workspace/DemoSettings'
import { canLeaveWorkspaceDraft } from '../workspace/unsaved-draft'
import { loadPlannerData, savePlannerData } from '../planner/planner-storage'
import { careerOpportunity, weeklyWorkload, workspaceStudent } from './demo-summary'
import { IndustryPage } from '../industry/IndustryPage'
import { loadIndustryActivity, saveIndustryActivity, updateIndustryActivity } from '../industry/industry-state'
import { discoverablePassport } from '../industry/talent-projection'
import { useEffect, useRef, useState } from 'react'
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
import { assessSkills, loadRoadmap, recentEvidence, saveRoadmap, updateRoadmapProgress } from '../roadmap/roadmap-state'
import { ProjectsPage } from '../projects/ProjectsPage'
import { getProgress, loadProjectActivity, saveProjectActivity, type ProjectProgress } from '../projects/project-state'
import { DashboardOverview } from './DashboardOverview'
import { DashboardShell } from './DashboardShell'
import { workspacePages, type WorkspacePage } from './data'

const workspaceRoutes = ['dashboard', 'planner', 'mentor', 'projects', 'passport', 'roadmap', 'industry', 'settings'] as const
type RoutedPage = (typeof workspaceRoutes)[number] | 'portfolio'

const projectsPath = import.meta.env.BASE_URL + 'projects'
const cvPath = import.meta.env.BASE_URL + 'passport/cv'
const industryPath = import.meta.env.BASE_URL + 'industry'

export function workspacePageFromPath(path: string) {
  const clean = path.replace(/\/$/, '')
  if (clean === cvPath) return 'portfolio' as const
  if (clean.startsWith(industryPath + '/')) return 'industry'
  if (clean.startsWith(projectsPath + '/')) return 'projects'
  return workspaceRoutes.find(page => import.meta.env.BASE_URL + page === clean)
}

function industryPathFromLocation(path: string) {
  if (path.startsWith(industryPath + '/')) return path.slice(industryPath.length + 1).replace(/\/$/, '') || undefined
}

function projectIdFromPath(path: string) {
  if (path.startsWith(projectsPath + '/')) return path.slice(projectsPath.length + 1).replace(/\/$/, '') || undefined
}

export function DashboardPage({ initialPage }: { initialPage: RoutedPage }) {
  const [page, setPage] = useState<WorkspacePage>(initialPage)
  const currentPath = useRef(window.location.pathname + window.location.search + window.location.hash)
  const [planner, setPlanner] = useState(loadPlannerData)
  const [projectId, setProjectId] = useState(() => projectIdFromPath(window.location.pathname))
  const [handoff, setHandoff] = useState<MentorHandoff | null>(null)
  const [activity, setActivity] = useState(loadProjectActivity)
  const [industry, setIndustry] = useState(loadIndustryActivity)
  const [industrySection, setIndustrySection] = useState(() => industryPathFromLocation(window.location.pathname))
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
  const opportunity = careerOpportunity(role.title)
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
      if (event.storageArea !== localStorage || (event.key !== passportStorageKey && event.key !== null)) return
      const latest = loadPassport()
      passportFromOtherTab.current = latest
      setPassport(latest)
    }
    window.addEventListener('storage', syncPassport)
    return () => window.removeEventListener('storage', syncPassport)
  }, [])
  useEffect(() => savePlannerData(planner), [planner])
  useEffect(() => saveRoadmap(roadmap), [roadmap])
  useEffect(() => saveIndustryActivity(industry), [industry])

  useEffect(() => saveProjectActivity(activity), [activity])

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
      setIndustrySection(industryPathFromLocation(window.location.pathname))
    }
    window.addEventListener('popstate', restoreRoute)
    return () => window.removeEventListener('popstate', restoreRoute)
  }, [])

  useEffect(() => {
    document.title = (workspacePages.find(item => item.id === page)?.label ?? 'Dashboard') + ' · Skillowave'
  }, [page])

  function navigate(nextPage: WorkspacePage, detail?: string) {
    const routed = workspaceRoutes.find(item => item === nextPage) ?? 'dashboard'
    const id = routed === 'projects' ? detail : undefined
    const industryDetail = routed === 'industry' ? detail : undefined
    const path = nextPage === 'portfolio' ? cvPath : import.meta.env.BASE_URL + routed + (id || industryDetail ? '/' + (id ?? industryDetail) : '')
    if (window.location.pathname.replace(/\/$/, '') !== path) {
      if (!canLeaveWorkspaceDraft()) return false
      window.history.pushState(null, '', path)
      currentPath.current = path
    }
    setPage(nextPage)
    setProjectId(id)
    setIndustrySection(industryDetail)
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

  function updateProject(id: string, update: (item: ProjectProgress) => ProjectProgress) {
    setActivity(previous => ({ ...previous, [id]: update(getProgress(previous, id)) }))
  }

  return (
    <DashboardShell page={page} onNavigate={navigate} student={student}
      notifications={workload.filter(item => (item.kind === 'Exam' || item.kind === 'Project deadline' || item.priority === 'High') && !item.completed)
        .slice(0, 3).map(item => ({ id: item.kind + ':' + item.id, title: item.title, detail: item.course + ' · ' + item.due }))}>
      <div hidden={page !== 'dashboard'}>
        <DashboardOverview roadmap={roadmapSummary} evidence={evidence} onNavigate={navigate} onOpenProject={() => navigate('projects', 'campus-navigation')} projectActivity={campus} student={student} workload={workload} opportunity={opportunity}
          onOpenOpportunity={id => navigate('industry', 'opportunities/' + id)}
          onCompleteTask={(kind, id, completed) => setPlanner(previous => ({
            ...previous, [kind]: previous[kind].map(item => item.id === id ? { ...item, completed } : item),
          }))} />
      </div>
      <div hidden={page !== 'planner'}>
        <PlannerPage data={planner} setData={setPlanner} onExploreProjects={() => navigate('projects', 'course-registration')} onAskMentor={prompt => askMentor(prompt, 'learning')}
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
          newEvidence={recentEvidence(evidenceProjects)} onRoleChange={id => setRoadmap(previous => ({ ...previous, roleId: id }))}
          onProgress={(id, status) => setRoadmap(previous => updateRoadmapProgress(previous, role, id, status))}
          onOpenProject={id => navigate('projects', id)} onOpenPassport={() => navigate('passport')}
          onSchedule={scheduleActivity} onAskMentor={askMentor} />
      )}
      {page === 'industry' && (
        <IndustryPage path={industrySection} career={role.title} activity={industry}
          passport={discoverablePassport(passport, skills, evidenceProjects)}
          onNavigate={path => navigate('industry', path)}
          onAction={(key, id) => setIndustry(previous => updateIndustryActivity(previous, key, id))}
          onOpenProject={id => navigate('projects', id)} onOpenRoadmap={() => navigate('roadmap')}
          onAskMentor={prompt => askMentor(prompt, 'project')}
          onOpenPrivacy={() => { if (navigate('passport')) setPrivacyRequest(previous => previous + 1) }} />
      )}
      {page === 'settings' && (
        <DemoSettings onOpenPrivacy={() => { if (navigate('passport')) setPrivacyRequest(previous => previous + 1) }} />
      )}
    </DashboardShell>
  )
}
