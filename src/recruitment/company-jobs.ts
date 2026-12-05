import { activeAccount } from '../auth/auth-store'
import { publicCompanyById } from '../company/company-profile'
import { employmentTypes, experienceLevels, isClosed, workplaces, type Job } from './jobs'

export const companyJobsStorageKey = 'skillowave.company-jobs.v1'
export const companyJobsLock = 'skillowave.recruitment.shared'

type Lifecycle = 'draft' | 'published' | 'closed'
type CompanyJob = Job & { requirements: string[]; lifecycle: Lifecycle; createdAt: string; updatedAt: string }
type JobFields = Pick<Job, 'title' | 'description' | 'responsibilities' | 'requiredSkills' | 'employmentType'
  | 'workplace' | 'location' | 'compensation' | 'experienceLevel' | 'deadline' | 'field'> & { requirements: string[] }

function currentCompany() {
  const account = activeAccount()
  if (account?.role !== 'company') throw new Error('Sign in as a company to manage vacancies.')
  return account
}

function validDate(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date))
    && new Date(date).toISOString().slice(0, 10) === date
}

function isJob(value: unknown): value is CompanyJob {
  if (!value || typeof value !== 'object') return false
  const job = value as CompanyJob
  return typeof job.id === 'string' && typeof job.companyId === 'string' && job.source === 'company'
    && ['draft', 'published', 'closed'].includes(job.lifecycle)
    && (job.lifecycle === 'published' ? job.status === 'open' : job.status === 'closed')
    && [job.title, job.description, job.location, job.deadline, job.experience, job.field, job.postedDate,
      job.instructions, job.education, job.createdAt, job.updatedAt].every(item => typeof item === 'string')
    && [job.responsibilities, job.requirements, job.requiredSkills, job.preferredSkills].every(items => Array.isArray(items) && items.every(item => typeof item === 'string'))
    && Array.isArray(job.screeningQuestions) && job.screeningQuestions.every(question => question && typeof question.id === 'string'
      && typeof question.prompt === 'string' && typeof question.required === 'boolean')
    && (job.lifecycle === 'draft' ? !job.deadline || validDate(job.deadline) : validDate(job.deadline) && validDate(job.postedDate))
    && (job.compensation === undefined || typeof job.compensation === 'string')
    && employmentTypes.includes(job.employmentType) && workplaces.includes(job.workplace) && experienceLevels.includes(job.experienceLevel)
}

function records() {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(companyJobsStorageKey) ?? '[]')
    return Array.isArray(data) ? data.filter(isJob) : []
  } catch {
    return []
  }
}

function persist(jobs: CompanyJob[]) {
  try {
    localStorage.setItem(companyJobsStorageKey, JSON.stringify(jobs))
  } catch {
    throw new Error('This browser could not save the vacancy. Check available storage and try again.')
  }
}

function withCompanyWrite<T>(update: (jobs: CompanyJob[], companyId: string) => T, expectedCompanyId?: string) {
  const companyId = currentCompany().id
  if (expectedCompanyId !== undefined && expectedCompanyId !== companyId) {
    return Promise.reject(new Error('The active company has changed. Sign in again to continue.'))
  }
  const run = () => {
    if (currentCompany().id !== companyId) throw new Error('The active company has changed. Sign in again to continue.')
    return update(records(), companyId)
  }
  return navigator.locks ? navigator.locks.request(companyJobsLock, run) : Promise.resolve().then(run)
}

export function loadCompanyJobs(): Job[] {
  const companyId = activeAccount()
  return companyId?.role === 'company' ? records().filter(job => job.companyId === companyId.id) : []
}

export function loadPublishedCompanyJobs(): Job[] {
  return records().filter(job => job.lifecycle !== 'draft' && publicCompanyById(job.companyId))
}

export function findCompanyJob(id: string) {
  return loadPublishedCompanyJobs().find(job => job.id === id)
}

function clean(fields: JobFields): JobFields {
  return {
    title: fields.title.trim(), description: fields.description.trim(), location: fields.location.trim(),
    field: fields.field.trim(), compensation: fields.compensation?.trim() || undefined,
    responsibilities: fields.responsibilities.map(item => item.trim()).filter(Boolean),
    requirements: fields.requirements.map(item => item.trim()).filter(Boolean),
    requiredSkills: [...new Set(fields.requiredSkills.map(item => item.trim()).filter(Boolean))],
    employmentType: fields.employmentType, workplace: fields.workplace, experienceLevel: fields.experienceLevel, deadline: fields.deadline,
  }
}

function validate(job: JobFields, ready: boolean, accepting = ready) {
  if (![job.title, job.location].every(value => value.length <= 160) || job.field.length > 120
    || job.description.length > 4000 || (job.compensation?.length ?? 0) > 160
    || job.responsibilities.length > 20 || job.responsibilities.some(item => item.length > 400)
    || job.requirements.length > 20 || job.requirements.some(item => item.length > 400)
    || job.requiredSkills.length > 20 || job.requiredSkills.some(item => item.length > 100)) {
    throw new Error('Keep the posting within the field limits. Responsibilities, requirements, and required skills each support up to 20 entries.')
  }
  if (!employmentTypes.includes(job.employmentType) || !workplaces.includes(job.workplace) || !experienceLevels.includes(job.experienceLevel)) {
    throw new Error('Choose a valid employment type, workplace type, and experience level.')
  }
  if (job.deadline && !validDate(job.deadline)) throw new Error('Enter a valid application deadline.')
  if (!ready) return
  if (!job.title || !job.description || !job.responsibilities.length || !job.requirements.length || !job.requiredSkills.length || !job.location || !job.deadline) {
    throw new Error('Add a title, description, responsibilities, requirements, required skills, location, and deadline before publishing.')
  }
  if (accepting && job.deadline < new Date().toLocaleDateString('sv-SE')) throw new Error('Choose today or a future date as the application deadline.')
}

function ownVacancy(jobs: CompanyJob[], companyId: string, id: string, updatedAt?: string) {
  const job = jobs.find(item => item.id === id && item.companyId === companyId)
  if (!job) throw new Error('This vacancy is unavailable to your company.')
  if (updatedAt && job.updatedAt !== updatedAt) throw new Error('This vacancy changed in another tab. Reopen the editor before saving.')
  return job
}

export function saveCompanyJob(input: JobFields, options: { id?: string; updatedAt?: string; publish?: boolean; expectedCompanyId: string }) {
  return withCompanyWrite((jobs, companyId) => {
    if (!publicCompanyById(companyId)) throw new Error('A company profile is required to create a vacancy.')
    const previous = options.id ? ownVacancy(jobs, companyId, options.id, options.updatedAt) : undefined
    const lifecycle = options.publish ? 'published' : previous?.lifecycle ?? 'draft'
    const fields = clean(input)
    validate(fields, lifecycle !== 'draft', lifecycle === 'published')
    const now = new Date().toISOString()
    const updated: CompanyJob = {
      ...fields, id: previous?.id ?? crypto.randomUUID(), companyId, lifecycle,
      status: lifecycle === 'published' ? 'open' : 'closed', source: 'company',
      createdAt: previous?.createdAt ?? now, updatedAt: now,
      postedDate: previous?.postedDate || (lifecycle === 'published' ? new Date().toLocaleDateString('sv-SE') : ''),
      preferredSkills: [], education: '', experience: '', screeningQuestions: [],
      instructions: 'Use the application to select the relevant work and contact details you want to share.',
    }
    persist(previous ? jobs.map(job => job.id === previous.id ? updated : job) : [updated, ...jobs])
    return updated
  }, options.expectedCompanyId)
}

export function changeCompanyJob(job: Job, action: 'publish' | 'close' | 'reopen' | 'delete') {
  return withCompanyWrite((jobs, companyId) => {
    const current = ownVacancy(jobs, companyId, job.id, job.updatedAt)
    if (action === 'delete') {
      if (current.lifecycle !== 'draft') throw new Error('Only drafts can be deleted.')
      persist(jobs.filter(item => item.id !== job.id))
      return
    }
    if (action === 'close' && current.lifecycle !== 'published') throw new Error('Only published vacancies can be closed.')
    if (action === 'publish' && current.lifecycle !== 'draft') throw new Error('Only drafts can be published.')
    if (action === 'reopen' && current.lifecycle !== 'closed' && !isClosed(current)) throw new Error('Only closed vacancies can be reopened.')
    if (action !== 'close') validate(current, true)
    const next: CompanyJob = {
      ...current, lifecycle: action === 'close' ? 'closed' : 'published',
      status: action === 'close' ? 'closed' : 'open', updatedAt: new Date().toISOString(),
      postedDate: current.postedDate || new Date().toLocaleDateString('sv-SE'),
    }
    persist(jobs.map(item => item.id === next.id ? next : item))
  })
}
