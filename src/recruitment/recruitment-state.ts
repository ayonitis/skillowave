import { studentKey, studentStorage } from '../auth/auth-store'
import { isClosed, type Job } from './jobs'

export const recruitmentStorageKey = 'skillowave.recruitment.v1'

export type ApplicationDraft = {
  step: number
  name: string
  email: string
  motivation: string
  selected: string[]
  answers: Record<string, string>
}

export type ApplicationMaterial = { id: string; label: string; details: { label: string; value: string }[] }
export type ApplicationPacket = {
  name: string
  materials: ApplicationMaterial[]
  motivation: string
  answers: { question: string; answer: string }[]
}
export type SubmittedApplication = ApplicationPacket & {
  reference: string
  jobId: string
  jobTitle: string
  companyId: string
  companyName: string
  submittedAt: string
  status: 'Submitted' | 'Withdrawn'
  withdrawnAt?: string
}

type RecruitmentState = {
  savedIds: string[]
  drafts: Record<string, ApplicationDraft>
  applications: SubmittedApplication[]
}

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

function string(value: unknown) {
  return typeof value === 'string' ? value : ''
}

function isDraft(value: unknown): value is ApplicationDraft {
  const item = object(value)
  return typeof item.step === 'number' && Number.isInteger(item.step) && item.step >= 0 && item.step <= 3
    && [item.name, item.email, item.motivation].every(field => typeof field === 'string')
    && Array.isArray(item.selected) && item.selected.every(field => typeof field === 'string')
    && item.answers === object(item.answers) && Object.values(item.answers).every(answer => typeof answer === 'string')
}

function labelValue(value: unknown, label: string, key: string) {
  const entry = object(value)
  return typeof entry[label] === 'string' && typeof entry[key] === 'string'
}

function isMaterial(value: unknown): value is ApplicationMaterial {
  const material = object(value)
  return typeof material.id === 'string' && typeof material.label === 'string'
    && Array.isArray(material.details) && material.details.every(field => labelValue(field, 'label', 'value'))
}

function isApplication(value: unknown): value is SubmittedApplication {
  const app = object(value)
  return [app.reference, app.jobId, app.jobTitle, app.companyId, app.companyName, app.name, app.motivation]
    .every(field => typeof field === 'string')
    && Number.isFinite(Date.parse(string(app.submittedAt)))
    && (app.status === 'Submitted' || (app.status === 'Withdrawn' && Number.isFinite(Date.parse(string(app.withdrawnAt)))))
    && Array.isArray(app.materials) && app.materials.every(isMaterial)
    && Array.isArray(app.answers) && app.answers.every(field => labelValue(field, 'question', 'answer'))
}

function readState(): RecruitmentState {
  let raw: Record<string, unknown>
  try {
    raw = object(JSON.parse(studentStorage.getItem(recruitmentStorageKey) ?? '{}'))
  } catch {
    raw = {}
  }
  return {
    savedIds: [...new Set(strings(raw.savedIds))],
    drafts: Object.fromEntries(Object.entries(object(raw.drafts)).filter((entry): entry is [string, ApplicationDraft] => isDraft(entry[1]))),
    applications: Array.isArray(raw.applications) ? raw.applications.filter(isApplication) : [],
  }
}

function writeState(state: RecruitmentState) {
  try {
    studentStorage.setItem(recruitmentStorageKey, JSON.stringify(state))
  } catch {
    throw new Error('This browser could not save your demo recruitment activity. Check your browser storage and try again.')
  }
}

export function loadSavedJobs() {
  return readState().savedIds
}

async function writeRecruitment<T>(update: () => T) {
  const lock = studentKey(recruitmentStorageKey)
  return navigator.locks ? navigator.locks.request(lock, update) : update()
}

export function toggleSavedJob(id: string) {
  return writeRecruitment(() => {
    const state = readState()
    state.savedIds = state.savedIds.includes(id) ? state.savedIds.filter(saved => saved !== id) : [...state.savedIds, id]
    writeState(state)
    return state.savedIds
  })
}

export function loadDrafts() {
  return readState().drafts
}

export function saveDraft(jobId: string, draft: ApplicationDraft) {
  return writeRecruitment(() => {
    const state = readState()
    if (state.applications.some(app => app.jobId === jobId)) return
    state.drafts[jobId] = draft
    writeState(state)
  })
}

export function loadApplications() {
  return readState().applications
}

export function hasSubmitted(jobId: string) {
  return loadApplications().some(app => app.jobId === jobId)
}

export async function submitApplication(job: Job, companyName: string, packet: ApplicationPacket) {
  return writeRecruitment(() => persistApplication(job, companyName, packet))
}

function persistApplication(job: Job, companyName: string, packet: ApplicationPacket) {
  const state = readState()
  if (state.applications.some(app => app.jobId === job.id)) throw new Error('You already submitted a demo application for this vacancy.')
  if (isClosed(job)) throw new Error('This vacancy is closed and can no longer accept applications.')
  const application: SubmittedApplication = {
    ...packet, reference: 'SW-' + crypto.randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase(),
    jobId: job.id, jobTitle: job.title, companyId: job.companyId, companyName,
    submittedAt: new Date().toISOString(), status: 'Submitted',
  }
  delete state.drafts[job.id]
  state.applications.unshift(application)
  writeState(state)
  return application
}

export function withdrawApplication(reference: string) {
  return writeRecruitment(() => {
    const state = readState()
    const index = state.applications.findIndex(app => app.reference === reference && app.status === 'Submitted')
    if (index === -1) throw new Error('This demo application is no longer eligible for withdrawal.')
    state.applications[index] = { ...state.applications[index], status: 'Withdrawn', withdrawnAt: new Date().toISOString() }
    writeState(state)
    return state.applications
  })
}
