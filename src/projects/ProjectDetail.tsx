import { ArrowLeft, ArrowRight, BookOpen, MessageCircle } from 'lucide-react'
import { useRef } from 'react'
import { PrototypeFigure } from '../components/ProjectShowcase'
import type { Project } from './project-data'
import type { Ref } from 'react'
import type { ProjectProgress, ProjectSubmissionRecord } from './project-state'
import { sampleReviewerNote } from './project-evaluation'
import './project-detail.css'

const rubric = [
  { label: 'Functionality', weight: 30, score: 88 },
  { label: 'Conceptual understanding', weight: 25, score: 90 },
  { label: 'Code/design quality', weight: 20, score: 82 },
  { label: 'Problem solving', weight: 15, score: 84 },
  { label: 'Documentation', weight: 10, score: 80 },
]
const overallScore = Math.round(rubric.reduce((sum, criterion) => sum + criterion.weight * criterion.score / 100, 0))

function DateLabel({ value }: { value: string }) {
  return <time dateTime={value}>{new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value))}</time>
}

function Rubric({ scored }: { scored?: boolean }) {
  return (
    <table className="project-workspace-rubric">
      <caption className="sr-only">{scored ? 'Simulated criterion scores' : 'Project rubric weights'}</caption>
      <thead><tr><th scope="col">Criterion</th><th scope="col">Weight</th>{scored && <th scope="col">Score</th>}</tr></thead>
      <tbody>
        {rubric.map(item => (
          <tr key={item.label}>
            <th scope="row">{item.label}</th><td>{item.weight}%</td>{scored && <td>{item.score}/100</td>}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function SubmissionFacts({ record }: { record: ProjectSubmissionRecord }) {
  return (
    <dl className="project-workspace-facts">
      {record.github && <div><dt>GitHub repository</dt><dd>{record.github}</dd>{record.githubDescription && <dd>{record.githubDescription}</dd>}</div>}
      {record.zip && <div><dt>ZIP file name</dt><dd>{record.zip}</dd></div>}
      {record.screenshots.length > 0 && <div><dt>Screenshot names</dt><dd>{record.screenshots.join(', ')}</dd></div>}
      {record.video && <div><dt>Demo video URL</dt><dd>{record.video}</dd></div>}
      {record.written && <div><dt>Written explanation</dt><dd>{record.written}</dd></div>}
    </dl>
  )
}

function SampleEvaluation({ projectId, panelRef }: { projectId: string; panelRef: Ref<HTMLElement> }) {
  const campus = projectId === 'campus-navigation'
  return (
    <section className="project-workspace-section project-workspace-feedback" ref={panelRef} tabIndex={-1} aria-labelledby="project-feedback-title">
      <p className="project-workspace-kicker">Simulated sample feedback</p>
      <h2 id="project-feedback-title">Evaluation and feedback</h2>
      <p>These scores are fixed examples. This demo does not inspect GitHub repositories, files, or written submissions.</p>
      <h3>Overall sample score: {overallScore}/100</h3>
      <Rubric scored />
      <h3>Strengths</h3>
      <p>{campus ? 'The sample flow gives first-time visitors a clear route and keeps important locations easy to find.' : 'The sample solution has a focused scope and shows how the core concepts support the intended outcome.'}</p>
      <h3>Areas for improvement</h3>
      <p>{campus ? 'Make accessible routes easier to find on narrow screens and explain why you chose each navigation pattern.' : 'Include a repeatable test case for an edge condition and explain how you verified the result.'}</p>
      <h3>Sample reviewer note</h3>
      <blockquote>{sampleReviewerNote(projectId)}</blockquote>
      <h3>Suggested next step</h3>
      <p>{campus ? 'Walk through the prototype on a small screen and document one change that would improve the experience.' : 'Document one test case, what you expected to happen, and what you learned from the result.'}</p>
    </section>
  )
}

type ProjectDetailProps = {
  project: Project
  progress: ProjectProgress
  onBack: () => void
  onStart: () => void
  onToggleStep: (index: number) => void
  onSubmit: () => void
  onPreviewFeedback: () => void
  onComplete: () => void
  onOpenPassport: () => void
  onAskMentor: (prompt: string, mode: 'tutor' | 'project') => void
}

export function ProjectDetail({ project, progress, onBack, onStart, onToggleStep, onSubmit, onPreviewFeedback, onComplete, onAskMentor, onOpenPassport }: ProjectDetailProps) {
  const roadmap = useRef<HTMLElement>(null)
  const evaluation = useRef<HTMLElement>(null)
  const careerEvidence = useRef<HTMLElement>(null)
  const history = useRef<HTMLElement>(null)
  const latestSubmission = useRef<HTMLDetailsElement>(null)
  const started = progress.status !== 'Not started'
  const inProgress = progress.status === 'In progress'
  const checklistComplete = progress.completedSteps.length === project.steps.length
  const canEditChecklist = inProgress || progress.status === 'Submitted' || progress.status === 'Feedback received'
  const feedback = progress.status === 'Feedback received' || progress.status === 'Completed'
  const campus = project.id === 'campus-navigation'

  return (
    <div className="project-workspace">
      <header className="project-workspace-header">
        <button type="button" className="project-workspace-back" onClick={onBack}>
          <ArrowLeft size={17} aria-hidden="true" /> Back to Mini-Projects
        </button>
        <p className="project-workspace-kicker">Demonstration project · {project.course}</p>
        <div><h1 tabIndex={-1}>{project.title}</h1><p className="project-workspace-summary">{project.objective}</p></div>
        <div className="project-workspace-meta">
          <span>{project.difficulty}</span><span>{project.effort.join('–')} hours</span><span className="project-workspace-status" role="status">{progress.status}</span>
        </div>
        <div className="project-workspace-actions">
          {!started && <button type="button" className="button button-primary compact" onClick={() => { onStart(); roadmap.current?.focus() }}>Start project</button>}
          {inProgress && <>
            <button type="button" className="button button-secondary compact" onClick={() => roadmap.current?.focus()}>Continue project <ArrowRight size={17} aria-hidden="true" /></button>
            <button type="button" className="button button-primary compact" onClick={onSubmit}>Submit project</button>
          </>}
          {progress.status === 'Submitted' && <button type="button" className="button button-primary compact" onClick={() => { onPreviewFeedback(); requestAnimationFrame(() => evaluation.current?.focus()) }}>View sample evaluation</button>}
          {progress.status === 'Feedback received' && <button type="button" className="button button-primary compact" onClick={() => { onComplete(); requestAnimationFrame(() => careerEvidence.current?.focus()) }} disabled={!checklistComplete}>Mark project complete</button>}
          {progress.submissions.length > 0 && (
            <button type="button" className="button button-secondary compact" onClick={() => {
              if (latestSubmission.current) latestSubmission.current.open = true
              history.current?.focus()
            }}>View previous submission</button>
          )}
        </div>
      </header>

      <div className="project-workspace-grid">
        <div className="project-workspace-column">
          <section className="project-workspace-section" aria-labelledby="project-overview-title">
            <h2 id="project-overview-title">Project overview</h2>
            <dl className="project-workspace-facts">
              <div><dt>Problem</dt><dd>{project.problem}</dd></div>
              <div><dt>Expected outcome</dt><dd>{project.outcome}</dd></div>
              <div><dt>Why it matters</dt><dd>{project.why}</dd></div>
            </dl>
            {campus && <div className="project-workspace-campus"><PrototypeFigure /></div>}
          </section>
          <section className="project-workspace-section" ref={roadmap} tabIndex={-1} aria-labelledby="project-roadmap-title">
            <h2 id="project-roadmap-title">Project roadmap</h2>
            {progress.status === 'Feedback received' && !checklistComplete && <p>Finish the checklist before marking the project complete. Sample feedback does not verify the work.</p>}
            <p>{progress.completedSteps.length} of {project.steps.length} steps completed{!started ? ' · Start the project to track your progress.' : ''}</p>
            <progress className="project-workspace-progress" max={project.steps.length} value={progress.completedSteps.length} aria-label="Project steps completed" />
            <ol className="project-workspace-steps" role="list">
              {project.steps.map((step, index) => (
                <li key={step}><label><input type="checkbox" checked={progress.completedSteps.includes(index)} disabled={!canEditChecklist} onChange={() => onToggleStep(index)} />{step}</label></li>
              ))}
            </ol>
          </section>
          {progress.submissions.length > 0 && (
            <section ref={history} tabIndex={-1} className="project-workspace-section" aria-labelledby="project-submission-history-title">
              <h2 id="project-submission-history-title">Submission history</h2>
              <p>Local demo records. File names are retained as references.</p>
              <ol className="project-workspace-history" role="list">
                {progress.submissions.map((record, index) => (
                  <li key={record.id}>
                    <details ref={index === 0 ? latestSubmission : undefined}>
                      <summary>Submission {progress.submissions.length - index} · <DateLabel value={record.submittedAt} /></summary>
                      <SubmissionFacts record={record} />
                    </details>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {feedback && <SampleEvaluation projectId={project.id} panelRef={evaluation} />}
        </div>

        <div className="project-workspace-column">
          <section className="project-workspace-section" aria-labelledby="project-learning-title">
            <h2 id="project-learning-title">Learning requirements</h2>
            <dl className="project-workspace-facts">
              <div><dt>Prerequisites</dt><dd>{project.prerequisites.join(', ')}</dd></div>
              <div><dt>Academic concepts</dt><dd>{project.concepts.join(', ')}</dd></div>
              <div><dt>Required skills</dt><dd>{project.requiredSkills.join(', ')}</dd></div>
              <div><dt>Skills you’ll develop</dt><dd>{project.skills.join(', ')}</dd></div>
            </dl>
          </section>
          <section className="project-workspace-section" aria-labelledby="project-deliverables-title">
            <h2 id="project-deliverables-title">Deliverables</h2>
            <ul className="project-workspace-bullets">{project.deliverables.map(item => <li key={item}>{item}</li>)}</ul>
            <h3>Evaluation criteria</h3>
            <Rubric />
          </section>
          <section className="project-workspace-section project-workspace-mentor" aria-labelledby="project-mentor-title">
            <h2 id="project-mentor-title">Ask AI Mentor</h2>
            <p>Open the scripted mentor demo with a draft you can review before sending.</p>
            <div className="project-workspace-actions">
              <button type="button" className="button button-secondary compact" onClick={() => onAskMentor('Explain this concept for my project: ' + project.concepts[0] + '.', 'tutor')}>
                <BookOpen size={16} aria-hidden="true" /> Explain a project concept
              </button>
              <button type="button" className="button button-secondary compact" onClick={() => onAskMentor('Help me plan this mini-project: ' + project.title + '.', 'project')}>
                <MessageCircle size={16} aria-hidden="true" /> Help me plan this project
              </button>
            </div>
          </section>
          {progress.status === 'Completed' && (
            <section className="project-workspace-section" ref={careerEvidence} tabIndex={-1} aria-labelledby="project-career-evidence-title">
              <p className="project-workspace-kicker">Prototype evidence</p>
              <h2 id="project-career-evidence-title">Career evidence</h2>
              <dl className="project-workspace-facts">
                {progress.completedAt && <div><dt>Completion date</dt><dd><DateLabel value={progress.completedAt} /></dd></div>}
                <div><dt>Skills represented in this sample</dt><dd>{project.skills.join(', ')}</dd></div>
                <div><dt>Project evidence</dt><dd>{project.deliverables.join(', ')}</dd></div>
                <div><dt>Submission and feedback</dt><dd>{progress.submissions.length} local submission{progress.submissions.length === 1 ? '' : 's'} and simulated sample evaluation</dd></div>
              </dl>
              <p>This completed work is eligible for your Career Passport. You choose whether to share it.</p>
              <button type="button" className="button button-secondary compact" onClick={onOpenPassport}>Open Career Passport</button>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
