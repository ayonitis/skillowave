import { activeAccount, demoStudentId, studentStorage } from '../auth/auth-store'
import { achievementKinds, cvSections, defaultPassport, safeWebAddress, shareSections, skillCategories, type Achievement, type Passport, type Profile, type Sharing, type Skill } from './passport-data'

export const passportStorageKey = 'skillowave.passport.v1'

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

function text(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback
}

function date(value: unknown) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value)) ? value : ''
}

function flags<K extends string>(keys: readonly K[], value: unknown, fallback: Record<K, boolean>): Record<K, boolean> {
  const saved = record(value)
  return Object.fromEntries(keys.map(name => [name, typeof saved[name] === 'boolean' ? saved[name] : fallback[name]])) as Record<K, boolean>
}

function profileFrom(value: unknown): Profile {
  const saved = record(value)
  const { profile } = defaultPassport
  const account = activeAccount()
  const personal = account?.role === 'student' && account.id !== demoStudentId
  const defaultName = personal ? account.name : profile.name
  const website = text(saved.website)
  return {
    name: text(saved.name, defaultName), institution: text(saved.institution, personal ? '' : profile.institution),
    department: text(saved.department, personal ? '' : profile.department), semester: text(saved.semester, personal ? '' : profile.semester),
    career: text(saved.career, personal ? '' : profile.career), intro: text(saved.intro, personal ? '' : profile.intro),
    email: text(saved.email), website: safeWebAddress(website) ? website : '',
  }
}

function isSkill(value: unknown): value is Skill {
  const item = record(value)
  return !!text(item.id) && !!text(item.name).trim() && skillCategories.some(category => item.category === category)
    && ['Interested', 'Developing', 'Demonstrated'].some(status => item.status === status)
    && typeof item.description === 'string' && typeof item.next === 'string'
}

function isAchievement(value: unknown): value is Achievement {
  const item = record(value)
  return !!text(item.id) && !!text(item.title).trim() && !!text(item.issuer).trim()
    && achievementKinds.some(kind => item.kind === kind) && (item.date === '' || !!date(item.date))
    && typeof item.description === 'string' && typeof item.attachment === 'string'
    && typeof item.url === 'string' && (!item.url || safeWebAddress(item.url))
}

function sharingFrom(value: unknown): Sharing {
  const saved = record(value)
  return {
    enabled: saved.enabled === true,
    discoverable: saved.enabled === true && saved.discoverable === true,
    token: text(saved.token),
    sections: flags(shareSections, saved.sections, defaultPassport.sharing.sections),
    projectIds: strings(saved.projectIds), skillIds: strings(saved.skillIds), achievementIds: strings(saved.achievementIds),
    contactFields: strings(saved.contactFields).filter((field): field is 'email' | 'website' => field === 'email' || field === 'website'),
  }
}

export function loadPassport(): Passport {
  try {
    const saved = record(JSON.parse(studentStorage.getItem(passportStorageKey) ?? '{}'))
    return {
      profile: profileFrom(saved.profile), updatedAt: date(saved.updatedAt), featured: strings(saved.featured),
      skills: Array.isArray(saved.skills) ? saved.skills.filter(isSkill) : [],
      achievements: Array.isArray(saved.achievements) ? saved.achievements.filter(isAchievement) : [],
      sharing: sharingFrom(saved.sharing), cv: flags(cvSections, saved.cv, defaultPassport.cv),
    }
  } catch {
    return { ...defaultPassport, profile: profileFrom(null) }
  }
}

export function savePassport(passport: Passport) {
  try {
    studentStorage.setItem(passportStorageKey, JSON.stringify(passport))
  } catch {
    // The passport remains usable in memory when storage is unavailable.
  }
}
