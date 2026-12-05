import { flushSync } from 'react-dom'
import { useRef, useState, type FormEvent } from 'react'
import type { EvidenceProject } from '../passport/passport-data'
import { projects } from '../projects/project-data'
import { careerRoles, type CareerRole, type RoadmapActivity, type RoadmapStage } from './roadmap-catalog'
import type { ActivityProgress, SkillAssessment } from './roadmap-state'
import './roadmap.css'

type MentorMode = 'tutor' | 'career' | 'project'

type Props = {
  role: CareerRole
  assessments: SkillAssessment[]
  progress: Record<string, ActivityProgress>
  scheduled: Record<string, string>
  newEvidence: EvidenceProject[]
  onRoleChange: (id: string) => void
  onProgress: (id: string, status: ActivityProgress | undefined) => void
  onOpenProject: (id: string) => void
  onOpenPassport: () => void
  onSchedule: (activity: RoadmapActivity, date: string) => boolean | void
  onAskMentor: (prompt: string, mode: MentorMode) => void
}

const gapGroups: { status: SkillAssessment['status']; description: string }[] = [
  { status: 'Demonstrated', description: 'Career Passport has supporting project evidence.' },
  { status: 'Developing', description: 'Current learning or project work points to practice.' },
  { status: 'To develop', description: 'The role needs these skills, and the workspace has no evidence of current practice.' },
]

function countCompleted(activities: RoadmapActivity[], progress: Props['progress']) {
  return activities.filter(activity => progress[activity.id] === 'Completed').length
}

function ProgressBar({ label, completed, total }: { label: string; completed: number; total: number }) {
  return (
    <progress className="roadmap-progress-bar" aria-label={label}
      aria-valuetext={completed + ' of ' + total} value={completed} max={total || 1} />
  )
}

function ProgressOverview({ completed, active, total, assessments }: {
  completed: number; active: number; total: number; assessments: SkillAssessment[]
}) {
  const percent = total ? Math.round(completed / total * 100) : 0
  return (
    <section className="roadmap-section" aria-labelledby="roadmap-progress">
      <header><h2 id="roadmap-progress">Career Progress Overview</h2></header>
      <div className="roadmap-progress-grid">
        <article className="roadmap-progress-card">
          <h3>Roadmap completion</h3>
          <div className="roadmap-completion">
            <div className="roadmap-ring" style={{ backgroundImage:
              'conic-gradient(var(--color-brand) 0 ' + percent + '%, var(--roadmap-track-color) 0)' }}>
              <span>{percent}%</span>
            </div>
            <div className="roadmap-completion-detail">
              <p><strong>{completed} of {total}</strong> activities completed</p>
              <ProgressBar label="Roadmap activities completed" completed={completed} total={total} />
              <p className="roadmap-muted">{active} in progress · {total - completed - active} upcoming</p>
            </div>
          </div>
        </article>
        <article className="roadmap-progress-card">
          <h3>Skill development</h3>
          <ul className="roadmap-skill-distribution" role="list">
            {gapGroups.map(({ status }) => {
              const count = assessments.filter(assessment => assessment.status === status).length
              return (
                <li key={status} data-skill-status={status}>
                  <div><span>{status}</span><span>{count} of {assessments.length}</span></div>
                  <ProgressBar label={status + ' skills'} completed={count} total={assessments.length} />
                </li>
              )
            })}
          </ul>
        </article>
        <article className="roadmap-progress-card roadmap-history">
          <h3>Learning activity</h3>
          <p className="roadmap-history-title">Activity history unavailable</p>
          <p className="roadmap-muted">The roadmap records which activities you complete. A timeline needs completion dates.</p>
        </article>
      </div>
    </section>
  )
}

function SkillGaps({ role, assessments, onAskMentor, onOpenProject, onOpenPassport }:
  Pick<Props, 'role' | 'assessments' | 'onAskMentor' | 'onOpenProject' | 'onOpenPassport'>) {
  return (
    <section className="roadmap-section" aria-labelledby="roadmap-skills">
      <header>
        <h2 id="roadmap-skills">Skill requirements and evidence</h2>
        <p className="roadmap-muted">Open a skill to see why it matters and what supports its current classification.</p>
      </header>
      <div className="roadmap-gaps">
        {gapGroups.map(({ status, description }) => {
          const entries = assessments.filter(entry => entry.status === status)
          return (
            <section className="roadmap-gap" key={status} aria-label={status + ' skills'}>
              <h3>{status} ({entries.length})</h3>
              <p className="roadmap-muted">{description}</p>
              {entries.length === 0 && <p>None for this role yet.</p>}
              {entries.map(({ skill, source, evidence }) => (
                <details className="roadmap-skill" key={skill.name}>
                  <summary>{skill.name}<span className="roadmap-priority">{skill.priority}</span></summary>
                  <p>{skill.why}</p>
                  <p className="roadmap-muted">{source}</p>
                  <p><strong>Suggested practice: </strong>{skill.activity}</p>
                  {evidence.map(({ project }) => (
                    <button className="roadmap-link" key={project.id} type="button" onClick={() => onOpenProject(project.id)}>
                      View evidence: {project.title}
                    </button>
                  ))}
                  <div className="roadmap-actions">
                    <button className="roadmap-link" type="button" onClick={() => onAskMentor(
                      'Why does ' + skill.name + ' matter for a ' + role.title + ', and how can I practice it in a small activity?', 'career',
                    )}>Ask Mentor about {skill.name}</button>
                  </div>
                </details>
              ))}
            </section>
          )
        })}
      </div>
      <button className="roadmap-link" type="button" onClick={onOpenPassport}>Open Career Passport</button>
    </section>
  )
}

function Stage({ stage, status, position, progress, scheduled, onProgress, onOpenProject, onPlan, onAskMentor }:
  Pick<Props, 'progress' | 'scheduled' | 'onProgress' | 'onOpenProject' | 'onAskMentor'> & {
    stage: RoadmapStage; status: 'Completed' | 'In progress' | 'Upcoming' | 'Blocked'; position: number; onPlan: (item: RoadmapActivity) => void
  }) {
  const completed = countCompleted(stage.activities, progress)
  const total = stage.activities.length
  return (
    <li className="roadmap-stage" data-status={status}>
      <div className="roadmap-stage-heading">
        <h3>{position + 1}. {stage.title}</h3>
        <span className="roadmap-badge" data-status={status}>{status === 'Blocked' ? 'Blocked by prerequisites' : status}</span>
      </div>
      <p className="roadmap-muted">{stage.description}</p>
      <div className="roadmap-stage-progress">
        <p>{completed} of {total} activities completed</p>
        <ProgressBar label={stage.title + ' activities completed'} completed={completed} total={total} />
      </div>
      <dl className="roadmap-detail-list">
        <div><dt>Skills</dt><dd>{stage.skills.join(', ')}</dd></div>
        {stage.prerequisites.length > 0 && <div><dt>Prerequisites</dt><dd>{stage.prerequisites.join('; ')}</dd></div>}
        <div><dt>Completion requirement</dt><dd>{stage.completion}</dd></div>
        <div><dt>Evidence to produce</dt><dd>{stage.evidence}</dd></div>
      </dl>
      <ul className="roadmap-stage-list" role="list">
        {stage.activities.map(activity => {
          const current = progress[activity.id]
          const project = projects.find(item => item.id === activity.projectId)
          const date = scheduled[activity.id]
          const activityStatus = current ?? (status === 'Blocked' ? 'Blocked' : 'Upcoming')
          return (
            <li className="roadmap-activity" key={activity.id} tabIndex={-1}>
              <div className="roadmap-stage-heading">
                <h4>{activity.title}</h4>
                <span className="roadmap-badge" data-status={activityStatus}>{activityStatus}</span>
                <span className="roadmap-muted">{activity.hours}h estimated</span>
              </div>
              <p className="roadmap-muted">{activity.description}</p>
              {date && <p>In Academic Planner for <time dateTime={date}>{date}</time></p>}
              <div className="roadmap-actions">
                {status !== 'Blocked' && current === undefined &&
                  <button className="button button-secondary compact" type="button" onClick={event => { event.currentTarget.closest('li')?.focus(); onProgress(activity.id, 'In progress') }} aria-label={'Start ' + activity.title}>Start</button>}
                {status !== 'Blocked' && current === 'In progress' &&
                  <button className="button button-primary compact" type="button" onClick={event => { event.currentTarget.closest('li')?.focus(); onProgress(activity.id, 'Completed') }} aria-label={'Complete ' + activity.title}>Mark complete</button>}
                {status !== 'Blocked' && current !== 'Completed' && !date &&
                  <button className="button button-secondary compact" type="button" onClick={() => onPlan(activity)} aria-label={'Add ' + activity.title + ' to Academic Planner'}>Add to Planner</button>}
                {project && <button className="roadmap-link" type="button" onClick={() => onOpenProject(project.id)}>Open {project.title}</button>}
                <button className="roadmap-link" type="button" onClick={() => onAskMentor(
                  project ? 'Help me plan this mini-project: ' + project.title + '.' : 'Help me practice ' + activity.skills.join(', ') + ' while working on ' + activity.title + '.',
                  project ? 'project' : 'tutor',
                )} aria-label={'Ask Mentor about ' + activity.title}>Ask Mentor</button>
              </div>
            </li>
          )
        })}
      </ul>
    </li>
  )
}

export function RoadmapPage(props: Props) {
  const { role, assessments, progress, scheduled, newEvidence, onRoleChange, onSchedule, onOpenProject } = props
  const dialog = useRef<HTMLDialogElement>(null)
  const [planned, setPlanned] = useState<RoadmapActivity | null>(null)
  const [planError, setPlanError] = useState(false)
  const activities = role.stages.flatMap(stage => stage.activities)
  const completed = countCompleted(activities, progress)
  const active = activities.filter(activity => progress[activity.id] === 'In progress').length
  const estimatedHours = activities.filter(activity => progress[activity.id] !== 'Completed').reduce((total, activity) => total + activity.hours, 0)
  const firstOpenStage = role.stages.findIndex(stage => stage.activities.some(activity => progress[activity.id] !== 'Completed'))
  const recommendations = projects.flatMap(project => {
    const skills = [...new Set(activities.filter(activity => activity.projectId === project.id).flatMap(activity => activity.skills))]
    return skills.length ? [{ project, skills }] : []
  })
  const hoursScheduled = activities.filter(activity => scheduled[activity.id]).reduce((total, activity) => total + activity.hours, 0)

  function openPlan(activity: RoadmapActivity) {
    flushSync(() => { setPlanned(activity); setPlanError(false) })
    dialog.current?.showModal()
  }

  function reviewPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!planned) return
    const date = String(new FormData(event.currentTarget).get('date') ?? '')
    if (!date) return
    if (onSchedule(planned, date) === false) {
      setPlanError(true)
    } else {
      dialog.current?.close()
    }
  }

  return (
    <div className="roadmap-workspace">
      <header className="roadmap-heading">
        <p className="roadmap-kicker">Student workspace · Sample career paths</p>
        <h1>Career Roadmap</h1>
        <p className="roadmap-muted">Use your learning and project evidence to decide what to practice next.</p>
      </header>

      <section className="roadmap-target" aria-labelledby="roadmap-target-title">
        <div><h2 id="roadmap-target-title">{role.title}</h2><p className="roadmap-muted">{role.description}</p></div>
        <label className="roadmap-control">Target career
          <select value={role.id} onChange={event => onRoleChange(event.currentTarget.value)}>
            {careerRoles.map(career => <option key={career.id} value={career.id}>{career.title}</option>)}
          </select>
        </label>
      </section>

      <ProgressOverview completed={completed} active={active} total={activities.length} assessments={assessments} />

      <SkillGaps {...props} />

      <section className="roadmap-section" aria-labelledby="roadmap-stages">
        <header>
          <h2 id="roadmap-stages">Progressive roadmap</h2>
          <p className="roadmap-muted">Finish the current stage to unlock the next one. Activity completion records practice without changing skill evidence.</p>
        </header>
        <ol className="roadmap-track" role="list">
          {role.stages.map((stage, index) => (
            <Stage key={stage.id} {...props} stage={stage} position={index} onPlan={openPlan}
              status={firstOpenStage === -1 || index < firstOpenStage ? 'Completed' : index === firstOpenStage ? (stage.activities.some(item => progress[item.id]) ? 'In progress' : 'Upcoming') : 'Blocked'} />
          ))}
        </ol>
      </section>

      <section className="roadmap-section" aria-labelledby="roadmap-planning">
        <header><h2 id="roadmap-planning">Planning your study time</h2></header>
        <p className="roadmap-muted">{estimatedHours} hours of estimated activity effort remain. Activities already in your planner represent {hoursScheduled} hours of estimated effort.</p>
        <p className="roadmap-muted">Choose a date from an unlocked activity and review the session in Academic Planner alongside your other commitments.</p>
      </section>

      {recommendations.length > 0 && (
        <section className="roadmap-section" aria-labelledby="roadmap-projects">
          <header><h2 id="roadmap-projects">Recommended mini-projects</h2></header>
          <ul className="roadmap-resource-list" role="list">
            {recommendations.map(({ project, skills }) => (
              <li key={project.id}><button className="roadmap-link" type="button" onClick={() => onOpenProject(project.id)}>{project.title}</button><p className="roadmap-muted">Practice {skills.join(', ')}.</p></li>
            ))}
          </ul>
        </section>
      )}

      {newEvidence.length > 0 && (
        <section className="roadmap-section" aria-labelledby="roadmap-evidence">
          <header><h2 id="roadmap-evidence">Recent project evidence</h2></header>
          <ul className="roadmap-resource-list" role="list">
            {newEvidence.map(({ project }) => <li key={project.id}><button className="roadmap-link" type="button" onClick={() => onOpenProject(project.id)}>{project.title}</button></li>)}
          </ul>
        </section>
      )}

      <dialog className="roadmap-plan" ref={dialog} aria-labelledby="roadmap-plan-title">
        <h2 id="roadmap-plan-title">Plan a roadmap activity</h2>
        {planned && <p>{planned.title} · {planned.hours} hours estimated</p>}
        <form onSubmit={reviewPlan}>
          <label className="roadmap-control">Study date<input key={planned?.id} name="date" type="date" required /></label>
          <p>Review the time and workload in Academic Planner before saving.</p>
          {planError && <p role="alert">This activity is already scheduled, or the date could not be used.</p>}
          <div className="roadmap-actions">
            <button type="submit" className="button button-primary compact">Review in Academic Planner</button>
            <button type="button" className="button button-secondary compact" onClick={() => dialog.current?.close()}>Cancel</button>
          </div>
        </form>
      </dialog>
    </div>
  )
}
