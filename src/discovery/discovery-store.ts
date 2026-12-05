import { activeAccount, demoStudentId, isStudentAccountId } from '../auth/auth-store'
import { demoCompanyId, demoProspectAccountIds } from '../auth/demo-company-data'
import { defaultPassport, passportProjects, passportSkills, safeWebAddress, type Passport } from '../passport/passport-data'
import { loadPassport } from '../passport/passport-storage'
import { sampleReviewerNote } from '../projects/project-evaluation'
import { loadProjectActivity, type ProjectActivity } from '../projects/project-state'
import { companyJobsLock, companyJobsStorageKey, findCompanyJob } from '../recruitment/company-jobs'
import { isClosed } from '../recruitment/jobs'

export type DiscoveryPreferences = {
  enabled: boolean
  name: boolean
  education: boolean
  career: boolean
  overview: boolean
  skillIds: string[]
  projectIds: string[]
  achievementIds: string[]
  feedback: boolean
  links: boolean
}
export type DiscoveryProfile = {
  id: string
  name?: string
  education?: string
  career?: string
  overview?: string
  skills: { id: string; name: string; kind: 'Demonstrated' | 'Self-declared'; evidence: string[] }[]
  projects: { id: string; title: string; description: string; feedback?: string; links: { label: string; url: string }[]; skills: string[]; sample?: boolean }[]
  achievements: { id: string; title: string; issuer: string }[]
}
export type Invitation = {
  id: string
  studentId: string
  companyId: string
  jobId: string
  jobTitle: string
  message: string
  createdAt: string
  status: 'Pending' | 'Accepted' | 'Declined' | 'Withdrawn' | 'Expired'
  studentName?: string
}
type InvitationRecord = Omit<Invitation, 'studentName'> & { deadline: string }
type DiscoveryRecord = { id: string; preferences: DiscoveryPreferences; profile?: DiscoveryProfile }

export const discoveryStoragePrefix = 'skillowave.discovery.student.v1:'
export const invitationsStorageKey = 'skillowave.discovery.invitations.v1'
export const invitationMessageLimit = 1000
export const invitationsPath = import.meta.env.BASE_URL + 'student/invitations'
export const discoverySettingsPath = import.meta.env.BASE_URL + 'student/settings/discovery'

export function isDiscoveryStorageKey(key: string | null) {
  return key === null || key === invitationsStorageKey || key === companyJobsStorageKey
    || key.startsWith(discoveryStoragePrefix) || key.startsWith('skillowave.company.')
}

const statuses: Invitation['status'][] = ['Pending', 'Accepted', 'Declined', 'Withdrawn', 'Expired']

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function items(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function text(value: unknown, limit = 240) {
  return typeof value === 'string' ? value.trim().slice(0, limit) : ''
}

function strings(value: unknown, limit = 120) {
  return [...new Set(items(value).map(item => text(item, limit)).filter(Boolean))]
}

function preferencesFrom(value: unknown): DiscoveryPreferences {
  const raw = object(value)
  return {
    enabled: raw.enabled === true,
    name: raw.name === true,
    education: raw.education === true,
    career: raw.career === true,
    overview: raw.overview === true,
    skillIds: strings(raw.skillIds),
    projectIds: strings(raw.projectIds),
    achievementIds: strings(raw.achievementIds),
    feedback: raw.feedback === true,
    links: raw.links === true,
  }
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new Error('This browser could not save the change. Check browser storage and try again.')
  }
}

function withAccountWrite<T>(role: 'student' | 'company', change: (accountId: string) => T, expectedId?: string): Promise<T> {
  const account = activeAccount()
  if (account?.role !== role || (expectedId !== undefined && account.id !== expectedId)) return Promise.reject(new Error('Sign in with the appropriate account to continue.'))
  const run = () => {
    const signedIn = activeAccount()
    if (signedIn?.id !== account.id || signedIn.role !== role) throw new Error('The active account changed. Sign in again to continue.')
    return change(account.id)
  }
  return navigator.locks ? navigator.locks.request(companyJobsLock, run) : Promise.resolve().then(run)
}

function hasSharedContent(profile: DiscoveryProfile) {
  return Boolean(profile.name || profile.education || profile.career || profile.overview
    || profile.skills.length || profile.projects.length || profile.achievements.length)
}

function profileFrom(value: unknown, id: string, prefs: DiscoveryPreferences): DiscoveryProfile | undefined {
  if (!prefs.enabled || !value || typeof value !== 'object') return
  const raw = object(value)
  const projects: DiscoveryProfile['projects'] = items(raw.projects).flatMap(value => {
    const item = object(value)
    const id = text(item.id)
    const title = text(item.title)
    if (!title || !prefs.projectIds.includes(id)) return []
    const links: DiscoveryProfile['projects'][number]['links'] = prefs.links ? items(item.links).flatMap(value => {
      const link = object(value)
      const url = text(link.url, 1200)
      const label = text(link.label, 50)
      return label && safeWebAddress(url) ? [{ label, url }] : []
    }) : []
    const feedback = prefs.feedback ? text(item.feedback, 800) : ''
    return [{ id, title, description: text(item.description, 1000), feedback: feedback || undefined,
      links, skills: strings(item.skills), sample: item.sample === true }]
  })
  const selectedTitles = new Set(projects.map(project => project.title))
  const skills: DiscoveryProfile['skills'] = items(raw.skills).flatMap(value => {
    const item = object(value)
    const id = text(item.id)
    const name = text(item.name)
    if (!name || !prefs.skillIds.includes(id) || (item.kind !== 'Demonstrated' && item.kind !== 'Self-declared')) return []
    return [{ id, name, kind: item.kind, evidence: item.kind === 'Demonstrated'
      ? strings(item.evidence).filter(title => selectedTitles.has(title)) : [] }]
  })
  const selectedSkills = new Set(skills.map(skill => skill.name.toLowerCase()))
  const achievements: DiscoveryProfile['achievements'] = items(raw.achievements).flatMap(value => {
    const item = object(value)
    const id = text(item.id)
    const title = text(item.title)
    if (!title || !prefs.achievementIds.includes(id)) return []
    return [{ id, title, issuer: text(item.issuer) }]
  })
  const profile: DiscoveryProfile = {
    id,
    name: (prefs.name && text(raw.name, 120)) || undefined,
    education: (prefs.education && text(raw.education)) || undefined,
    career: (prefs.career && text(raw.career, 120)) || undefined,
    overview: (prefs.overview && text(raw.overview, 650)) || undefined,
    skills,
    projects: projects.map(project => ({ ...project, skills: project.skills.filter(skill => selectedSkills.has(skill.toLowerCase())) })),
    achievements,
  }
  return hasSharedContent(profile) ? profile : undefined
}

function readDiscovery(accountId: string): DiscoveryRecord | undefined {
  const raw = object(read(discoveryStoragePrefix + accountId))
  const id = text(raw.id)
  if (!id || !/^[a-f0-9-]{36}$/i.test(id)) return
  const preferences = preferencesFrom(raw.preferences)
  return { id, preferences, profile: profileFrom(raw.profile, id, preferences) }
}

function directory(companyId: string) {
  const isDemoCompany = companyId === demoCompanyId
  const profiles: DiscoveryProfile[] = []
  try {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index)
      if (!key?.startsWith(discoveryStoragePrefix)) continue
      const accountId = key.slice(discoveryStoragePrefix.length)
      const isDemoProspect = demoProspectAccountIds.some(id => id === accountId)
      if (isDemoCompany !== isDemoProspect || !isStudentAccountId(accountId)) continue
      const profile = readDiscovery(accountId)?.profile
      if (profile) profiles.push(profile)
    }
  } catch {
    // A blocked browser storage session has no discoverable profiles.
  }
  return profiles
}

export function loadDiscoverableStudents() {
  const account = activeAccount()
  return account?.role === 'company' ? directory(account.id) : []
}

export function loadDiscoveryPreferences() {
  const account = activeAccount()
  return preferencesFrom(account?.role === 'student' ? readDiscovery(account.id)?.preferences : null)
}

export function loadOwnDiscoveryProfile() {
  const account = activeAccount()
  return account?.role === 'student' ? readDiscovery(account.id)?.profile : undefined
}

function buildProjection(accountId: string, id: string, passport: Passport, activity: ProjectActivity, preferences: DiscoveryPreferences): DiscoveryProfile {
  const demo = accountId === demoStudentId
  const eligibleProjects = passportProjects(activity).filter(({ progress }) => progress.status === 'Completed'
    && progress.submissions.some(submission => demo || !submission.id.startsWith('sample-')))
  const selectedProjects = eligibleProjects.filter(({ project }) => preferences.projectIds.includes(project.id))
  const declaredSkills = new Set(passport.skills.map(skill => skill.id))
  const skills: DiscoveryProfile['skills'] = passportSkills(eligibleProjects, passport.skills).flatMap(skill => {
    if (!preferences.skillIds.includes(skill.id)) return []
    const demonstrated = skill.status === 'Demonstrated' && skill.evidence.length > 0
    if (!demonstrated && !declaredSkills.has(skill.id)) return []
    const evidence = demonstrated ? skill.evidence
      .filter(entry => preferences.projectIds.includes(entry.project.id))
      .map(entry => entry.project.title) : []
    return [{ id: skill.id, name: text(skill.name, 120), kind: demonstrated ? 'Demonstrated' : 'Self-declared', evidence }]
  })
  const selectedSkills = new Set(skills.map(skill => skill.name.toLowerCase()))
  const profileField = (field: 'department' | 'institution' | 'career' | 'intro') =>
    demo || passport.profile[field] !== defaultPassport.profile[field] ? text(passport.profile[field], field === 'intro' ? 650 : 120) : ''

  return {
    id,
    name: (preferences.name && text(passport.profile.name, 120)) || undefined,
    education: (preferences.education && [profileField('department'), profileField('institution')].filter(Boolean).join(' · ')) || undefined,
    career: (preferences.career && profileField('career')) || undefined,
    overview: (preferences.overview && profileField('intro')) || undefined,
    skills,
    projects: selectedProjects.map(({ project, progress }) => {
      const latest = progress.submissions.find(submission => demo || !submission.id.startsWith('sample-'))
      const links = preferences.links && latest ? [
        { label: 'Project repository', url: latest.github },
        { label: 'Demo video', url: latest.video },
      ].filter(link => safeWebAddress(link.url)) : []
      return { id: project.id, title: project.title, description: project.description,
        feedback: preferences.feedback ? 'Demo reviewer feedback: ' + sampleReviewerNote(project.id) : undefined,
        links, skills: project.skills.filter(skill => selectedSkills.has(skill.toLowerCase())),
        sample: latest?.id.startsWith('sample-') || undefined }
    }),
    achievements: passport.achievements.filter(item => preferences.achievementIds.includes(item.id))
      .map(({ id, title, issuer }) => ({ id, title: text(title), issuer: text(issuer) })),
  }
}

export function previewDiscovery(passport: Passport, activity: ProjectActivity, preferences: DiscoveryPreferences): DiscoveryProfile {
  const account = activeAccount()
  if (account?.role !== 'student') return { id: '', skills: [], projects: [], achievements: [] }
  return buildProjection(account.id, readDiscovery(account.id)?.id ?? '', passport, activity, preferences)
}

export function discoveryOptions(passport: Passport, activity: ProjectActivity) {
  const projects = passportProjects(activity)
  return previewDiscovery(passport, activity, { name: true, education: true, career: true, overview: true,
    enabled: false, feedback: true, links: true,
    skillIds: passportSkills(projects, passport.skills).map(skill => skill.id),
    projectIds: projects.map(({ project }) => project.id), achievementIds: passport.achievements.map(item => item.id) })
}

function persistProjection(accountId: string, id: string, preferences: DiscoveryPreferences) {
  const profile = preferences.enabled ? buildProjection(accountId, id, loadPassport(), loadProjectActivity(), preferences) : undefined
  const value = { id, preferences, profile: profile && hasSharedContent(profile) ? profile : undefined }
  const key = discoveryStoragePrefix + accountId
  if (JSON.stringify(value) !== JSON.stringify(read(key))) write(key, value)
}

export function saveDiscoveryPreferences(preferences: DiscoveryPreferences,
  expectedStudentId: string, intent: 'enable' | 'disable' | 'save', expectedPrefs?: DiscoveryPreferences) {
  return withAccountWrite('student', accountId => {
    const previous = readDiscovery(accountId)
    if (intent !== 'disable' && expectedPrefs
      && JSON.stringify(preferencesFrom(expectedPrefs)) !== JSON.stringify(previous?.preferences ?? preferencesFrom(null))) {
      throw new Error('Talent Discovery settings were changed in another tab. Reload or revert to the saved settings before editing.')
    }
    const id = previous?.id ?? crypto.randomUUID()
    const next = preferencesFrom(intent === 'disable' && previous ? previous.preferences : preferences)
    next.enabled = intent === 'enable' || (intent === 'save' && previous?.preferences.enabled === true)
    persistProjection(accountId, id, next)
  }, expectedStudentId)
}

export function refreshDiscoveryProfile(expectedStudentId: string) {
  if (activeAccount()?.id !== expectedStudentId) return Promise.resolve()
  return withAccountWrite('student', accountId => {
    const previous = readDiscovery(accountId)
    if (previous?.preferences.enabled) persistProjection(accountId, previous.id, previous.preferences)
  }, expectedStudentId)
}

export function resetDiscovery(expectedStudentId: string) {
  return withAccountWrite('student', accountId => {
    const previous = readDiscovery(accountId)
    if (previous) write(discoveryStoragePrefix + accountId, { id: previous.id, preferences: preferencesFrom(null) })
  }, expectedStudentId)
}

function invitationRecords() {
  return items(read(invitationsStorageKey)).flatMap(value => {
    const raw = object(value)
    const id = text(raw.id)
    const studentId = text(raw.studentId)
    const companyId = text(raw.companyId)
    const jobId = text(raw.jobId)
    const jobTitle = text(raw.jobTitle)
    const message = text(raw.message, invitationMessageLimit)
    const createdAt = text(raw.createdAt)
    const deadline = text(raw.deadline, 10)
    const status = statuses.find(status => status === raw.status)
    if (!id || !studentId || !companyId || !jobId || !jobTitle || !message || !Number.isFinite(Date.parse(createdAt))
      || !/^\d{4}-\d{2}-\d{2}$/.test(deadline) || !status) return []
    return [{ id, studentId, companyId, jobId, jobTitle, message, createdAt, deadline, status } satisfies InvitationRecord]
  })
}

function invitationStatus(invitation: InvitationRecord): Invitation['status'] {
  if (invitation.status !== 'Pending') return invitation.status
  const job = findCompanyJob(invitation.jobId)
  if (!job || job.companyId !== invitation.companyId
    || invitation.deadline < new Date().toLocaleDateString('sv-SE')) return 'Expired'
  return 'Pending'
}

function invitationView(invitation: InvitationRecord, studentName?: string): Invitation {
  const { id, studentId, companyId, jobId, jobTitle, message, createdAt } = invitation
  return { id, studentId, companyId, jobId, jobTitle, message, createdAt, status: invitationStatus(invitation), studentName }
}

export function loadStudentInvitations() {
  const account = activeAccount()
  const id = account?.role === 'student' ? readDiscovery(account.id)?.id : undefined
  return id ? invitationRecords().filter(invitation => invitation.studentId === id).map(invitation => invitationView(invitation)) : []
}

export function loadCompanyInvitations() {
  const account = activeAccount()
  if (account?.role !== 'company') return []
  const profiles = new Map(directory(account.id).map(profile => [profile.id, profile.name]))
  return invitationRecords().filter(invitation => invitation.companyId === account.id)
    .map(invitation => invitationView(invitation, profiles.get(invitation.studentId)))
}

export function sendInvitation(studentId: string, jobId: string, message: string) {
  return withAccountWrite('company', companyId => {
    const profile = directory(companyId).find(profile => profile.id === studentId)
    if (!profile) throw new Error('This student is no longer discoverable.')
    const job = findCompanyJob(jobId)
    if (!job || job.companyId !== companyId || isClosed(job)) {
      throw new Error('Choose an open vacancy owned by your company.')
    }
    const cleanMessage = message.trim()
    if (!cleanMessage || cleanMessage.length > invitationMessageLimit) {
      throw new Error('Enter a message between 1 and ' + invitationMessageLimit + ' characters.')
    }
    const records = invitationRecords()
    if (records.some(invitation => invitation.companyId === companyId && invitation.studentId === studentId
      && invitation.jobId === jobId && ['Pending', 'Accepted'].includes(invitationStatus(invitation)))) {
      throw new Error('An active invitation already exists for this student and vacancy.')
    }
    const invitation: InvitationRecord = {
      id: 'SWI-' + crypto.randomUUID(), studentId, companyId, jobId, jobTitle: job.title, message: cleanMessage,
      createdAt: new Date().toISOString(), status: 'Pending', deadline: job.deadline,
    }
    write(invitationsStorageKey, [invitation, ...records])
    return invitationView(invitation, profile.name)
  })
}

function updateInvitation(role: 'student' | 'company', id: string, response: 'Accepted' | 'Declined' | 'Withdrawn') {
  return withAccountWrite(role, accountId => {
    const records = invitationRecords()
    const studentId = role === 'student' ? readDiscovery(accountId)?.id : undefined
    const invitation = records.find(item => item.id === id
      && (role === 'student' ? item.studentId === studentId : item.companyId === accountId))
    if (!invitation || invitationStatus(invitation) !== 'Pending') {
      throw new Error('This invitation is no longer available for a response.')
    }
    if (response === 'Accepted') {
      const job = findCompanyJob(invitation.jobId)
      if (!job || isClosed(job)) throw new Error('This vacancy is not currently accepting applications.')
    }
    const updated = { ...invitation, status: response }
    write(invitationsStorageKey, records.map(item => item.id === id ? updated : item))
    return invitationView(updated)
  })
}

export function respondToInvitation(id: string, response: 'Accepted' | 'Declined') {
  if (response !== 'Accepted' && response !== 'Declined') return Promise.reject(new Error('Choose to accept or decline this invitation.'))
  return updateInvitation('student', id, response)
}

export function withdrawInvitation(id: string) {
  return updateInvitation('company', id, 'Withdrawn')
}
