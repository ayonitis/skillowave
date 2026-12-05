import { updateStudentRecord } from '../workspace/student-record'
import { activeAccount, demoStudentId, studentStorage } from '../auth/auth-store'
import { projects } from './project-data'

export type ProjectStatus = 'Not started' | 'In progress' | 'Submitted' | 'Feedback received' | 'Completed'
export type ProjectSubmissionRecord = {
  id: string
  submittedAt: string
  github: string
  githubDescription: string
  zip: string
  screenshots: string[]
  video: string
  written: string
}
export type ProjectProgress = {
  status: ProjectStatus
  completedSteps: number[]
  submissions: ProjectSubmissionRecord[]
  completedAt?: string
}
export type ProjectActivity = Record<string, ProjectProgress>

export const projectActivityStorageKey = 'skillowave.project-activity.v1'
const statuses: ProjectStatus[] = ['Not started', 'In progress', 'Submitted', 'Feedback received', 'Completed']
const empty: ProjectProgress = { status: 'Not started', completedSteps: [], submissions: [] }

function sampleSubmission(projectId: string, submittedAt: string, written: string): ProjectSubmissionRecord {
  return { id: 'sample-' + projectId, submittedAt, github: '', githubDescription: '', zip: '', screenshots: [], video: '', written }
}

const initial: ProjectActivity = {
  'campus-navigation': { status: 'In progress', completedSteps: [0, 1, 2], submissions: [] },
  'task-tracker': {
    status: 'Feedback received',
    completedSteps: projects.find(project => project.id === 'task-tracker')?.steps.map((_, index) => index) ?? [],
    submissions: [sampleSubmission('task-tracker', '2026-11-28T14:00:00Z', 'Built task creation and filtering with a responsive layout. I would improve keyboard feedback for completion.')],
  },
  'data-structures-visualizer': {
    status: 'Completed',
    completedSteps: projects.find(project => project.id === 'data-structures-visualizer')?.steps.map((_, index) => index) ?? [],
    submissions: [sampleSubmission('visualizer', '2026-11-25T13:00:00Z', 'Illustrated stack operations with step-by-step state updates and example use cases.')],
    completedAt: '2026-11-28T10:00:00Z',
  },
}

export function getProgress(activity: ProjectActivity, id: string) {
  return activity[id] ?? empty
}

function isDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function isSubmission(value: unknown): value is ProjectSubmissionRecord {
  if (typeof value !== 'object' || !value) return false
  const item = value as Partial<ProjectSubmissionRecord>
  return typeof item.id === 'string' && isDate(item.submittedAt)
    && [item.github, item.githubDescription, item.zip, item.video, item.written].every(field => typeof field === 'string')
    && Array.isArray(item.screenshots) && item.screenshots.every(name => typeof name === 'string')
}

function isProgress(value: unknown, steps: number): value is ProjectProgress {
  if (typeof value !== 'object' || !value) return false
  const item = value as Partial<ProjectProgress>
  return statuses.some(status => status === item.status)
    && Array.isArray(item.completedSteps) && item.completedSteps.every(step => Number.isInteger(step) && step >= 0 && step < steps)
    && new Set(item.completedSteps).size === item.completedSteps.length
    && Array.isArray(item.submissions) && item.submissions.every(isSubmission)
    && (item.status === 'Not started' || item.status === 'In progress' || item.submissions.length > 0)
    && (item.status === 'Completed' ? isDate(item.completedAt) : item.completedAt === undefined)
}

export function loadProjectActivity(): ProjectActivity {
  const useSampleActivity = activeAccount()?.id === demoStudentId
  const fallback = useSampleActivity ? initial : {}
  try {
    const raw: unknown = JSON.parse(studentStorage.getItem(projectActivityStorageKey) ?? '{}')
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return fallback
    const records = raw as Record<string, unknown>
    const result = { ...fallback }
    for (const project of projects) {
      const entry = records[project.id]
      if (!isProgress(entry, project.steps.length)) continue
      if (useSampleActivity) {
        result[project.id] = entry
        continue
      }
      const submissions = entry.submissions.filter(submission => !submission.id.startsWith('sample-'))
      if (entry.submissions.length && !submissions.length) continue
      result[project.id] = { ...entry, submissions }
    }
    return result
  } catch {
    return fallback
  }
}

export async function updateProjectActivity(
  expectedStudentId: string, id: string, update: (progress: ProjectProgress) => ProjectProgress,
) {
  return updateStudentRecord(expectedStudentId, projectActivityStorageKey, loadProjectActivity, latest => ({
    ...latest, [id]: update(getProgress(latest, id)),
  }))
}
