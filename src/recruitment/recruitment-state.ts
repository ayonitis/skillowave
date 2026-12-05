import { activeAccount, demoStudentId } from '../auth/auth-store'
import { publicCompanyById } from '../company/company-profile'
import { companyJobsLock, findCompanyJob, loadCompanyJobs } from './company-jobs'
import { companies, isClosed, jobs, type Job } from './jobs'

export const recruitmentStorageKey = 'skillowave.recruitment.v1'
export const sharedApplicationsKey = 'skillowave.recruitment.applications.v1'

export const recruiterApplicationStatuses = ['Submitted', 'Reviewing', 'Shortlisted', 'Interview', 'Rejected', 'Accepted'] as const
export const applicationStatuses = [...recruiterApplicationStatuses, 'Withdrawn'] as const
export type RecruiterApplicationStatus = (typeof recruiterApplicationStatuses)[number]
export type ApplicationStatus = (typeof applicationStatuses)[number]
type StatusHistory = { status: ApplicationStatus; at: string }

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
  studentId: string
  updatedAt: string
  status: ApplicationStatus
  history: StatusHistory[]
  selectedMaterialIds: string[]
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

function isStatus(value: unknown): value is ApplicationStatus {
  return applicationStatuses.some(status => status === value)
}

function isDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function isPacket(value: unknown): value is ApplicationPacket {
  const packet = object(value)
  return typeof packet.name === 'string' && typeof packet.motivation === 'string'
    && Array.isArray(packet.materials) && packet.materials.every(isMaterial)
    && Array.isArray(packet.answers) && packet.answers.every(field => labelValue(field, 'question', 'answer'))
}

function isHistory(value: unknown): value is StatusHistory {
  const entry = object(value)
  return isStatus(entry.status) && isDate(entry.at)
}

function applicationFrom(value: unknown, legacyStudentId?: string): SubmittedApplication | undefined {
  if (!isPacket(value)) return
  const item = value as ApplicationPacket & Record<string, unknown>
  const { reference, jobId, jobTitle, companyId, companyName, submittedAt, status, withdrawnAt } = item
  if (typeof reference !== 'string' || typeof jobId !== 'string' || typeof jobTitle !== 'string'
    || typeof companyId !== 'string' || typeof companyName !== 'string'
    || !isDate(submittedAt) || !isStatus(status) || (status === 'Withdrawn' && !isDate(withdrawnAt))) return
  const studentId = legacyStudentId ?? string(item.studentId)
  if (!studentId || (legacyStudentId && !jobs.some(job => job.id === jobId && job.companyId === companyId))) return

  const history: StatusHistory[] = Array.isArray(item.history) ? item.history.filter(isHistory) : []
  const updatedAt = isDate(item.updatedAt) ? item.updatedAt : isDate(withdrawnAt) ? withdrawnAt : submittedAt
  if (!history.length) {
    history.push({ status: 'Submitted', at: submittedAt })
    if (status !== 'Submitted') history.push({ status, at: updatedAt })
  }
  return {
    reference, jobId, jobTitle, companyId, companyName, submittedAt, studentId, status, updatedAt, history,
    withdrawnAt: status === 'Withdrawn' ? string(withdrawnAt) : undefined,
    name: item.name, motivation: item.motivation, answers: item.answers, materials: item.materials,
    selectedMaterialIds: item.materials.map(material => material.id),
  }
}

function applicationsFrom(value: unknown, legacyStudentId?: string) {
  return Array.isArray(value) ? value.flatMap(item => {
    const application = applicationFrom(item, legacyStudentId)
    return application ? [application] : []
  }) : []
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function privateKey(studentId: string) {
  return studentId === demoStudentId ? recruitmentStorageKey : 'skillowave.student.' + studentId + ':' + recruitmentStorageKey
}

function readPrivate(studentId: string): RecruitmentState {
  const raw = object(read(privateKey(studentId)))
  return {
    savedIds: [...new Set(strings(raw.savedIds))],
    drafts: Object.fromEntries(Object.entries(object(raw.drafts)).filter((entry): entry is [string, ApplicationDraft] => isDraft(entry[1]))),
    applications: applicationsFrom(raw.applications, studentId),
  }
}

function readShared() {
  return applicationsFrom(read(sharedApplicationsKey))
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new Error('This browser could not save your recruitment activity. Check available storage and try again.')
  }
}

function studentApplications(studentId: string, privateState = readPrivate(studentId), shared = readShared()) {
  return [...privateState.applications, ...shared.filter(app => app.studentId === studentId)]
    .sort((left, right) => right.submittedAt.localeCompare(left.submittedAt))
}

function currentId(role: 'student' | 'company') {
  const account = activeAccount()
  return account?.role === role ? account.id : undefined
}

async function mutate<T>(role: 'student' | 'company', update: (accountId: string) => T, expectedAccountId?: string) {
  const id = currentId(role)
  if (!id) throw new Error('Sign in to access this recruitment workspace.')
  if (expectedAccountId !== undefined && id !== expectedAccountId) throw new Error('Your account changed. Sign in again and retry.')
  const guardedUpdate = () => {
    if (currentId(role) !== id) throw new Error('Your account changed. Sign in again and retry.')
    return update(id)
  }
  return navigator.locks ? navigator.locks.request(companyJobsLock, guardedUpdate) : guardedUpdate()
}

export function loadSavedJobs() {
  const id = currentId('student')
  return id ? readPrivate(id).savedIds : []
}

export function toggleSavedJob(id: string, expectedStudentId: string) {
  return mutate('student', studentId => {
    const state = readPrivate(studentId)
    state.savedIds = state.savedIds.includes(id) ? state.savedIds.filter(saved => saved !== id) : [...state.savedIds, id]
    write(privateKey(studentId), state)
    return state.savedIds
  }, expectedStudentId)
}

export function loadDrafts() {
  const id = currentId('student')
  if (!id) return {}
  const state = readPrivate(id)
  const submitted = new Set(studentApplications(id, state).map(app => app.jobId))
  return Object.fromEntries(Object.entries(state.drafts).filter(([jobId]) => !submitted.has(jobId)))
}

export function saveDraft(jobId: string, draft: ApplicationDraft, expectedStudentId: string) {
  return mutate('student', studentId => {
    const state = readPrivate(studentId)
    if (studentApplications(studentId, state).some(app => app.jobId === jobId)) return
    state.drafts[jobId] = draft
    write(privateKey(studentId), state)
  }, expectedStudentId)
}

export function loadApplications() {
  const id = currentId('student')
  return id ? studentApplications(id) : []
}

export function hasSubmitted(jobId: string) {
  return loadApplications().some(app => app.jobId === jobId)
}

export function submitApplication(job: Job, packet: ApplicationPacket, expectedStudentId: string) {
  return mutate('student', studentId => {
    const liveJob = jobs.find(item => item.id === job.id) ?? findCompanyJob(job.id)
    if (!liveJob || isClosed(liveJob)) throw new Error('This vacancy is closed and can no longer accept applications.')
    const state = readPrivate(studentId)
    const shared = readShared()
    if (studentApplications(studentId, state, shared).some(app => app.jobId === job.id)) {
      throw new Error('You already submitted an application for this vacancy.')
    }
    const companyName = liveJob.source === 'company'
      ? publicCompanyById(liveJob.companyId)?.companyName : companies[liveJob.companyId]?.name
    if (!companyName) throw new Error('This company profile is no longer available.')
    if (!isPacket(packet) || !packet.name.trim()) throw new Error('Enter valid applicant information before submitting.')
    const answers = liveJob.screeningQuestions.map(question => ({
      question: question.prompt, answer: packet.answers.find(entry => entry.question === question.prompt)?.answer.trim() ?? '',
    }))
    if (liveJob.screeningQuestions.some((question, index) => question.required && !answers[index].answer)) {
      throw new Error('Answer the required screening questions before submitting.')
    }
    const materials = packet.materials.map(({ id, label, details }) => ({
      id, label, details: details.map(({ label, value }) => ({ label, value })),
    }))
    const now = new Date().toISOString()
    const application: SubmittedApplication = {
      name: packet.name.trim(), materials, answers, motivation: packet.motivation.trim(),
      reference: 'SW-' + crypto.randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase(),
      jobId: liveJob.id, jobTitle: liveJob.title, companyId: liveJob.companyId, companyName,
      studentId, submittedAt: now, updatedAt: now, status: 'Submitted', history: [{ status: 'Submitted', at: now }],
      selectedMaterialIds: materials.map(material => material.id),
    }
    if (liveJob.source === 'company') {
      write(sharedApplicationsKey, [application, ...shared])
    } else {
      delete state.drafts[job.id]
      write(privateKey(studentId), { ...state, applications: [application, ...state.applications] })
    }
    return application
  }, expectedStudentId)
}

function nextStatus(app: SubmittedApplication, status: ApplicationStatus): SubmittedApplication {
  const at = new Date(Math.max(Date.now(), Date.parse(app.updatedAt) + 1)).toISOString()
  return { ...app, status, updatedAt: at, history: [...app.history, { status, at }], withdrawnAt: status === 'Withdrawn' ? at : undefined }
}

export function withdrawApplication(reference: string) {
  return mutate('student', studentId => {
    const state = readPrivate(studentId)
    const shared = readShared()
    const app = studentApplications(studentId, state, shared).find(item => item.reference === reference && item.status !== 'Withdrawn')
    if (!app) throw new Error('This application is no longer eligible for withdrawal.')
    const withdrawn = nextStatus(app, 'Withdrawn')
    if (state.applications.some(item => item.reference === reference)) {
      state.applications = state.applications.map(item => item.reference === reference ? withdrawn : item)
      write(privateKey(studentId), state)
      return studentApplications(studentId, state, shared)
    }
    const updated = shared.map(item => item.studentId === studentId && item.reference === reference ? withdrawn : item)
    write(sharedApplicationsKey, updated)
    return studentApplications(studentId, state, updated)
  })
}

function isOwnedApplication(app: SubmittedApplication, companyId: string) {
  return app.companyId === companyId && findCompanyJob(app.jobId)?.companyId === companyId
}

export function loadCompanyApplications() {
  const id = currentId('company')
  if (!id) return []
  const jobs = new Set(loadCompanyJobs().filter(job => job.lifecycle !== 'draft').map(job => job.id))
  return readShared().filter(app => app.companyId === id && jobs.has(app.jobId))
}

export function updateApplicationStatus(reference: string, status: RecruiterApplicationStatus, expectedUpdatedAt?: string) {
  return mutate('company', companyId => {
    if (!recruiterApplicationStatuses.includes(status)) throw new Error('Choose a valid application status.')
    const applications = readShared()
    const index = applications.findIndex(app => app.reference === reference && isOwnedApplication(app, companyId))
    const app = applications[index]
    if (!app || app.status === 'Withdrawn') throw new Error('This application is no longer active for this company.')
    if (app.status === status) return app
    if (expectedUpdatedAt && app.updatedAt !== expectedUpdatedAt) {
      throw new Error('This application changed in another tab. Review the latest status before updating it.')
    }
    const updated = nextStatus(app, status)
    applications[index] = updated
    write(sharedApplicationsKey, applications)
    return updated
  })
}
