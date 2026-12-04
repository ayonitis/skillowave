import { learning } from '../dashboard/data'
import { hasProjectEvidence } from './passport-data'
import { ArrowUpRight } from 'lucide-react'
import { sampleReviewerNote } from '../projects/project-evaluation'
import type { ProjectStatus, ProjectSubmissionRecord } from '../projects/project-state'
import type { Achievement, EvidenceProject, PassportSkill } from './passport-data'
import './passport-portfolio.css'

const projectRank: Record<ProjectStatus, number> = {
  'Completed': 0,
  'Feedback received': 1,
  'Submitted': 2,
  'In progress': 3,
  'Not started': 4,
}

function RecordedDate({ value }: { value?: string }) {
  if (!value || !Number.isFinite(Date.parse(value))) return <span className="passport-growth-undated">Date not recorded</span>

  return <time dateTime={value}>{new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value))}</time>
}

function SubmissionFacts({ submission }: { submission: ProjectSubmissionRecord }) {
  return (
    <dl className="passport-evidence-meta">
      {submission.github && <div><dt>GitHub repository</dt><dd>{submission.github}</dd>{submission.githubDescription && <dd>{submission.githubDescription}</dd>}</div>}
      {submission.zip && <div><dt>ZIP filename</dt><dd>{submission.zip}</dd></div>}
      {submission.screenshots.length > 0 && <div><dt>Screenshot filenames</dt><dd>{submission.screenshots.join(', ')}</dd></div>}
      {submission.video && <div><dt>Demo video</dt><dd>{submission.video}</dd></div>}
      {submission.written && <div><dt>Written evidence</dt><dd>{submission.written}</dd></div>}
    </dl>
  )
}

function hasFeedback(status: ProjectStatus) {
  return status === 'Completed' || status === 'Feedback received'
}

function OpenProject({ onClick, children, label }: { onClick: () => void; children: string; label: string }) {
  return (
    <button className="passport-project-action" type="button" onClick={onClick} aria-label={label}>
      {children} <ArrowUpRight size={15} aria-hidden="true" />
    </button>
  )
}

type PortfolioProps = {
  projects: EvidenceProject[]
  featured: string[]
  onFeature: (id: string, checked: boolean) => void
  onOpenProject: (id: string) => void
}

function ProjectEntry({ entry, featured, onFeature, onOpenProject, showFeatureControl }: {
  entry: EvidenceProject
  featured: boolean
  onFeature: PortfolioProps['onFeature']
  onOpenProject: PortfolioProps['onOpenProject']
  showFeatureControl: boolean
}) {
  const { project, progress } = entry
  const feedback = hasFeedback(progress.status)
  const eligible = hasProjectEvidence(entry)

  return (
    <article className="passport-project-entry">
      <div>
        <div className="passport-project-title">
          <h3>{project.title}</h3>
          <span className="passport-project-status" data-status={progress.status}>{progress.status}</span>
        </div>
        <p>{project.description}</p>
      </div>
      <dl className="passport-project-facts">
        <div><dt>Related skills</dt><dd>{project.skills.join(', ')}</dd></div>
        <div><dt>Related academic concepts</dt><dd>{project.concepts.join(', ')}</dd></div>
        <div><dt>Course</dt><dd>{project.course}</dd></div>
        {progress.status === 'Completed' && <div><dt>Completion date</dt><dd><RecordedDate value={progress.completedAt} /></dd></div>}
      </dl>
      {progress.submissions.length > 0 ? (
        <details className="passport-evidence-details">
          <summary>Project evidence · {progress.submissions.length} {progress.submissions.length === 1 ? 'submission' : 'submissions'}</summary>
          <div className="passport-evidence-content">
            {progress.submissions.map((submission, index) => (
              <section key={submission.id}>
                <h4>{submission.id.startsWith('sample-') ? 'Fictional sample submission' : 'Local prototype submission'} {progress.submissions.length - index} · <RecordedDate value={submission.submittedAt} /></h4>
                <SubmissionFacts submission={submission} />
              </section>
            ))}
            {feedback && (
              <section>
                <h4>Simulated sample feedback</h4>
                <p>{sampleReviewerNote(project.id)}</p>
              </section>
            )}
          </div>
        </details>
      ) : <p>Submission evidence will appear here once it is recorded in Mini-Projects.</p>}
      <div className="passport-project-actions">
        <OpenProject label={'Open project: ' + project.title} onClick={() => onOpenProject(project.id)}>Open project</OpenProject>
        {eligible && showFeatureControl && (
          <label>
            <input type="checkbox" checked={featured} onChange={event => onFeature(project.id, event.currentTarget.checked)} aria-label={'Feature ' + project.title} />
            Feature project
          </label>
        )}
      </div>
    </article>
  )
}

export function PassportPortfolio({ projects, featured, onFeature, onOpenProject }: PortfolioProps) {
  const active = projects.filter(({ progress }) => progress.status !== 'Not started')
    .sort((first, second) => projectRank[first.progress.status] - projectRank[second.progress.status])
  const highlights = active.filter(({ project, progress }) => featured.includes(project.id) && hasFeedback(progress.status) && progress.submissions.length > 0)

  return (
    <div className="passport-portfolio">
      <section className="passport-portfolio-section" aria-labelledby="passport-featured-title">
        <header className="passport-portfolio-header">
          <h2 id="passport-featured-title">Featured projects</h2>
          <p>Choose completed or evaluated work with a submission to highlight in your private portfolio. Manage employer visibility separately in Sharing.</p>
        </header>
        {highlights.length > 0 ? (
          <ul className="passport-portfolio-list passport-featured-list" role="list">
            {highlights.map(entry => (
              <li key={entry.project.id}><ProjectEntry entry={entry} featured onFeature={onFeature} onOpenProject={onOpenProject} showFeatureControl={false} /></li>
            ))}
          </ul>
        ) : <p className="passport-portfolio-empty">No featured projects yet. Choose a project from All projects below.</p>}
      </section>
      <section className="passport-portfolio-section" aria-labelledby="passport-all-projects-title">
        <header className="passport-portfolio-header">
          <h2 id="passport-all-projects-title">All projects</h2>
          <p>Completed and evaluated work appears first. Project status and evidence come from Mini-Projects.</p>
        </header>
        {active.length > 0 ? (
          <ul className="passport-portfolio-list" role="list">
            {active.map(entry => (
              <li key={entry.project.id}><ProjectEntry entry={entry} featured={featured.includes(entry.project.id)} onFeature={onFeature} onOpenProject={onOpenProject} showFeatureControl /></li>
            ))}
          </ul>
        ) : <p className="passport-portfolio-empty">Projects appear here when you start one in Mini-Projects.</p>}
      </section>
    </div>
  )
}

type TimelineEvent = {
  id: string
  title: string
  description: string
  date?: string
  projectId?: string
}

export function PassportTimeline({ projects, skills, achievements, updatedAt, onOpenProject }: {
  projects: EvidenceProject[]
  skills: PassportSkill[]
  achievements: Achievement[]
  updatedAt: string
  onOpenProject: (id: string) => void
}) {
  const events: TimelineEvent[] = learning.recent.map((title, index) => ({
    id: 'learning-' + index, title, description: 'Sample learning activity from the student dashboard.',
  }))

  for (const { project, progress } of projects) {
    if (progress.status === 'Not started') continue
    events.push({ id: 'start-' + project.id, title: 'Project started · ' + project.title, description: 'Started practical work connected to ' + project.course + '.', projectId: project.id })

    for (const submission of progress.submissions) {
      events.push({
        id: 'submission-' + project.id + '-' + submission.id,
        title: 'Project submitted · ' + project.title,
        description: submission.id.startsWith('sample-') ? 'Fictional sample submission in Mini-Projects.' : 'Submitted project work in this browser prototype.',
        date: submission.submittedAt,
        projectId: project.id,
      })
    }

    if (progress.status === 'Completed') {
      events.push({
        id: 'complete-' + project.id,
        title: 'Project completed · ' + project.title,
        description: 'Marked complete in Mini-Projects. Related skills: ' + project.skills.join(', ') + '.',
        date: progress.completedAt,
        projectId: project.id,
      })
    }
  }

  for (const skill of skills) {
    if (skill.status !== 'Demonstrated' || !skill.evidence.length) continue
    const source = skill.evidence.find(({ progress }) => progress.status === 'Completed') ?? skill.evidence[0]
    events.push({
      id: 'skill-' + skill.id,
      title: 'Skill evidence · ' + skill.name,
      description: 'Supported by ' + source.project.title + ' in this prototype.',
      date: source.progress.completedAt,
      projectId: source.project.id,
    })
  }

  for (const achievement of achievements) {
    events.push({
      id: 'achievement-' + achievement.id,
      title: achievement.title,
      description: 'Student-added entry · ' + achievement.issuer + '.',
      date: achievement.date,
    })
  }

  if (updatedAt) events.push({
    id: 'updated-profile',
    title: 'Passport updated',
    description: 'Saved changes to your Career Passport in this browser.',
    date: updatedAt,
  })

  const ordered = events.sort((first, second) => {
    const firstDate = first.date ? Date.parse(first.date) : 0
    const secondDate = second.date ? Date.parse(second.date) : 0
    return secondDate - firstDate
  })

  return (
    <section className="passport-growth" aria-labelledby="passport-growth-title">
      <h2 id="passport-growth-title">Growth timeline</h2>
      <p>Project milestones, evidence-backed skills, and student-added records. Dates are shown where recorded.</p>
      {ordered.length > 0 ? (
        <ol className="passport-growth-list" role="list">
          {ordered.map(event => (
            <li key={event.id} className="passport-growth-event" data-undated={!event.date || undefined}>
              <RecordedDate value={event.date} />
              <div>
                <h3>{event.title}</h3>
                <p>{event.description}</p>
                {event.projectId && <OpenProject label={'View evidence for ' + event.title} onClick={() => { if (event.projectId) onOpenProject(event.projectId) }}>View project evidence</OpenProject>}
              </div>
            </li>
          ))}
        </ol>
      ) : <p>Project and profile milestones will appear as they are recorded.</p>}
    </section>
  )
}
