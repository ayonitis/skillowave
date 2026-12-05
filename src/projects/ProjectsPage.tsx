import { useEffect, useRef, useState } from 'react'
import { ProjectDetail } from './ProjectDetail'
import { ProjectDiscovery } from './ProjectDiscovery'
import { ProjectSubmission } from './ProjectSubmission'
import { projects } from './project-data'
import { getProgress, type ProjectActivity, type ProjectProgress, type ProjectSubmissionRecord } from './project-state'

export function ProjectsPage({ projectId, activity, onOpen, onUpdate, onAskMentor, onOpenPassport }: {
  projectId?: string
  activity: ProjectActivity
  onOpen: (id?: string) => void
  onUpdate: (id: string, update: (progress: ProjectProgress) => ProjectProgress) => Promise<boolean>
  onOpenPassport: () => void
  onAskMentor: (prompt: string, mode: 'tutor' | 'project') => void
}) {
  const [submissionFor, setSubmissionFor] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const container = useRef<HTMLDivElement>(null)
  const project = projects.find(item => item.id === projectId)
  const submitting = !!project && submissionFor === project.id

  useEffect(() => {
    setSubmissionFor(null)
    setNotice('')
  }, [projectId])

  function focusContent() {
    requestAnimationFrame(() => {
      container.current?.querySelector<HTMLElement>('h1, h2')?.focus()
    })
  }

  async function confirm(record: Omit<ProjectSubmissionRecord, 'id' | 'submittedAt'>) {
    if (!project) return
    const saved = await onUpdate(project.id, previous => ({
      ...previous,
      status: 'Submitted',
      submissions: [{ ...record, id: crypto.randomUUID(), submittedAt: new Date().toISOString() }, ...previous.submissions],
    }))
    if (!saved) return
    setSubmissionFor(null)
    setNotice('Submission saved in this browser. Sample feedback is available to preview.')
    focusContent()
  }

  const progress = project ? getProgress(activity, project.id) : undefined
  return (
    <>
      <div hidden={!!projectId}><ProjectDiscovery activity={activity} onOpen={onOpen} /></div>
      {projectId && !project && (
        <section className="workspace-placeholder" aria-labelledby="project-not-found">
          <p>Mini-Projects</p>
          <h1 id="project-not-found">Project unavailable</h1>
          <p>Choose a project from the demo catalog.</p>
          <button className="button button-secondary" type="button" onClick={() => onOpen()}>Browse projects</button>
        </section>
      )}
      {project && progress && (
        <div ref={container}>
          {notice && <p className="sr-only" role="status">{notice}</p>}
          {submitting ? (
            <ProjectSubmission projectTitle={project.title} onConfirm={confirm} onCancel={() => {
              setSubmissionFor(null)
              focusContent()
            }} />
          ) : (
            <ProjectDetail project={project} progress={progress} onBack={() => onOpen()}
              onStart={() => onUpdate(project.id, previous => ({ ...previous, status: 'In progress' }))}
              onToggleStep={index => onUpdate(project.id, previous => ({
                ...previous,
                completedSteps: previous.completedSteps.includes(index)
                  ? previous.completedSteps.filter(step => step !== index)
                  : [...previous.completedSteps, index],
              }))}
              onSubmit={() => { setSubmissionFor(project.id); focusContent() }}
              onPreviewFeedback={() => onUpdate(project.id, previous => ({ ...previous, status: 'Feedback received' }))}
              onComplete={() => onUpdate(project.id, previous => previous.status === 'Feedback received' && previous.completedSteps.length === project.steps.length ? { ...previous, status: 'Completed', completedAt: new Date().toISOString() } : previous)}
              onAskMentor={onAskMentor} onOpenPassport={onOpenPassport} />
          )}
        </div>
      )}
    </>
  )
}
