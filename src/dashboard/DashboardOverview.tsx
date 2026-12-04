import { ArrowRight, CalendarDays, Fingerprint, FolderOpen, Map, MessageCircle, Route } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { learning, project, type WorkspacePage } from './data'
import { PrototypeFigure } from '../components/ProjectShowcase'
import { projects } from '../projects/project-data'
import type { ProjectProgress } from '../projects/project-state'
import type { careerOpportunity, weeklyWorkload, workspaceStudent } from './demo-summary'
import './dashboard-overview.css'

function Panel({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="overview-panel" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  )
}

function Progress({ label, value, total = 100 }: { label: string; value: number; total?: number }) {
  return <progress className="overview-progress" aria-label={label} value={value} max={total} />
}

type Workload = ReturnType<typeof weeklyWorkload>

function WeeklyOverview({ workload }: { workload: Workload }) {
  return (
    <Panel id="weekly-overview" title="Sample week workload">
      <ul className="overview-agenda" role="list">
        {!workload.length && <li>No items planned for the sample week.</li>}
        {workload.map((item) => (
          <li key={item.kind + item.id}>
            <time dateTime={item.date}>{item.due}</time>
            <div>
              <strong>{item.title}</strong>
              <p>{item.course}</p>
            </div>
            <div className="overview-agenda-type">
              <span>{item.kind}</span>
              {item.priority && <span>{item.priority} priority</span>}
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function LearningProgress() {
  return (
    <Panel id="learning-progress" title="Learning progress">
      <div className="overview-meter">
        <div><strong>{learning.course}</strong><span>{learning.completed} / {learning.total} topics</span></div>
        <Progress label={learning.course + ' topics completed'} value={learning.completed} total={learning.total} />
      </div>
      <h3>Skills in development</h3>
      {learning.skills.map((skill) => (
        <div className="overview-meter overview-skill" key={skill.name}>
          <div><span>{skill.name}</span><span>{skill.progress}%</span></div>
          <Progress label={skill.name + ' practice progress'} value={skill.progress} />
        </div>
      ))}
      <h3>Recently completed</h3>
      <ul className="overview-recent" role="list">
        {learning.recent.map((activity) => <li key={activity}>{activity}</li>)}
      </ul>
      <p className="overview-next"><strong>Suggested next step</strong> {learning.next}</p>
    </Panel>
  )
}

function ActiveProject({ activity, onOpen }: { activity: ProjectProgress; onOpen: () => void }) {
  const preview = useRef<HTMLDialogElement>(null)
  const stepCount = projects.find(item => item.id === 'campus-navigation')?.steps.length ?? 0
  const progress = stepCount ? Math.round(activity.completedSteps.length / stepCount * 100) : 0
  const stage = activity.status === 'In progress' ? project.stage : activity.status

  return (
    <Panel id="active-projects" title={activity.status === 'Completed' ? 'Recent mini-project' : 'Active mini-projects'}>
      <div className="overview-project-name">
        <Map size={21} aria-hidden="true" />
        <div><h3>{project.name}</h3><p>{project.objective}</p></div>
      </div>
      <div className="overview-meter">
        <div><strong>{stage}</strong><span>{progress}% of steps complete</span></div>
        <Progress label={project.name + ' progress'} value={progress} />
      </div>
      {activity.status === 'In progress' && (
        <dl className="overview-details">
          <div><dt>Next deliverable</dt><dd>{project.deliverable}</dd></div>
          <div><dt>Estimated effort remaining</dt><dd>{project.effort}</dd></div>
        </dl>
      )}
      <button className="button button-secondary compact" type="button" onClick={() => preview.current?.showModal()}>
        Open project preview
      </button>
      <dialog ref={preview} className="overview-project-dialog" aria-labelledby="project-preview-heading">
        <p className="overview-sample">Sample project preview</p>
        <h2 id="project-preview-heading">{project.name}</h2>
        <p>{project.objective}</p>
        <PrototypeFigure />
        <h3>Evidence to submit</h3>
        <ul className="overview-recent" role="list">
          {project.evidence.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <p className="overview-next"><strong>Next deliverable</strong> {project.deliverable}</p>
        <form method="dialog">
          <button className="button button-primary compact" type="submit" autoFocus>Close preview</button>
          <button className="button button-secondary compact" type="button" onClick={() => {
            preview.current?.close()
            onOpen()
          }}>Open project workspace</button>
        </form>
      </dialog>
    </Panel>
  )
}

type RoadmapSummary = { role: string; completed: number; total: number; demonstrated: string[]; developing: string[]; next?: string }

function RoadmapPreview({ roadmap }: { roadmap: RoadmapSummary }) {
  return (
    <Panel id="career-roadmap" title="Career roadmap preview">
      <div className="overview-project-name">
        <Route size={21} aria-hidden="true" />
        <div><h3>{roadmap.role}</h3><p>Target role · sample learning plan</p></div>
      </div>
      <div className="overview-meter">
        <div><strong>Roadmap activities</strong><span>{roadmap.completed} of {roadmap.total} complete</span></div>
        <Progress label="Roadmap activities completed" value={roadmap.completed} total={roadmap.total} />
      </div>
      <dl className="overview-details">
        <div><dt>Demonstrated skills</dt><dd>{roadmap.demonstrated.join(', ') || 'No matching evidence yet'}</dd></div>
        <div><dt>Currently developing</dt><dd>{roadmap.developing.join(', ') || 'No matching practice recorded'}</dd></div>
        <div><dt>Suggested next skill</dt><dd>{roadmap.next ?? 'Review your activity plan'}</dd></div>
      </dl>
    </Panel>
  )
}

type CompleteTask = (kind: 'assignments' | 'sessions', id: string, completed: boolean) => void

function UpcomingTasks({ workload, onComplete }: { workload: Workload; onComplete: CompleteTask }) {
  const tasks = workload.flatMap(item => item.taskKind ? [{ ...item, taskKind: item.taskKind }] : [])
  const completed = tasks.filter(task => task.completed).length
  return (
    <Panel id="upcoming-tasks" title="Upcoming tasks">
      <p className="overview-task-summary" role="status">{completed} of {tasks.length} complete</p>
      <ul className="overview-task-list" role="list">
        {tasks.map((task) => (
          <li key={task.taskKind + task.id}>
            <label>
              <input
                type="checkbox"
                aria-labelledby={`task-name-${task.taskKind}-${task.id}`}
                checked={task.completed ?? false}
                onChange={(event) => onComplete(task.taskKind, task.id, event.currentTarget.checked)}
              />
              <span className="overview-task-name">
                <strong id={`task-name-${task.taskKind}-${task.id}`}>{task.title}</strong>
                <span>{task.course}</span>
              </span>
              <time dateTime={task.date}>{task.due}</time>
              <span className="overview-priority">{task.priority ? task.priority + ' priority' : 'Study session'}</span>
            </label>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

const quickActions = [
  { page: 'mentor', label: 'Ask AI Mentor', Icon: MessageCircle },
  { page: 'projects', label: 'Explore Projects', Icon: FolderOpen },
  { page: 'roadmap', label: 'View Career Roadmap', Icon: Route },
  { page: 'passport', label: 'Career Passport', Icon: Fingerprint },
] as const

export function DashboardOverview({ onNavigate, onOpenProject, projectActivity, evidence, roadmap, student, workload, onCompleteTask, opportunity, onOpenOpportunity }: { student: ReturnType<typeof workspaceStudent>; workload: Workload; onCompleteTask: CompleteTask; opportunity: ReturnType<typeof careerOpportunity>; onOpenOpportunity: (id: string) => void; roadmap: RoadmapSummary; evidence: { projects: number; skills: number }; onNavigate: (id: WorkspacePage) => void; onOpenProject: () => void; projectActivity: ProjectProgress }) {
  return (
    <div className="dashboard-overview">
      <header className="overview-welcome">
        <p className="overview-sample">Demo workspace</p>
        <p className="overview-context">{student.institution} · {student.department} · {student.semester}</p>
        <h1>Good morning, {student.firstName}.</h1>
        <p>Here’s what’s happening with your learning journey this week.</p>
        <div className="overview-actions">
          {quickActions.map(({ page, label, Icon }) => (
            <button type="button" key={page} onClick={() => onNavigate(page)}>
              <Icon size={17} aria-hidden="true" /> {label} <ArrowRight size={14} aria-hidden="true" />
            </button>
          ))}
        </div>
      </header>
      <div className="overview-grid">
        <div className="overview-work">
          <p className="overview-kicker"><CalendarDays size={16} aria-hidden="true" /> Learn and build</p>
          <WeeklyOverview workload={workload} />
          <ActiveProject activity={projectActivity} onOpen={onOpenProject} />
        </div>
        <div className="overview-growth">
          <p className="overview-kicker"><Route size={16} aria-hidden="true" /> Prove and connect</p>
          <LearningProgress />
          <RoadmapPreview roadmap={roadmap} />
        </div>
      </div>
      <Panel id="dashboard-passport" title="Career evidence">
        <p>{evidence.projects} completed {evidence.projects === 1 ? 'project' : 'projects'} · {evidence.skills} {evidence.skills === 1 ? 'skill' : 'skills'} with supporting evidence</p>
        <button type="button" className="button button-secondary compact" onClick={() => onNavigate('passport')}>Open Career Passport</button>
      </Panel>
      <UpcomingTasks workload={workload} onComplete={onCompleteTask} />
      <Panel id="dashboard-industry" title="Explore industry">
        <p>{opportunity ? opportunity.title + ' · Fictional listing connected to your target role.' : 'Browse sample challenges and opportunities related to your career interests.'}</p>
        <button type="button" className="button button-secondary compact" onClick={() => opportunity ? onOpenOpportunity(opportunity.id) : onNavigate('industry')}>
          {opportunity ? 'View sample opportunity' : 'Open Industry Hub'}
        </button>
      </Panel>
    </div>
  )
}
