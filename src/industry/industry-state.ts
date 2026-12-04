import { studentStorage } from '../auth/auth-store'
import { challenges, opportunities } from './industry-data'

export type IndustryActivity = {
  savedChallenges: string[]
  joinedChallenges: string[]
  savedOpportunities: string[]
  registrations: string[]
}

const storageKey = 'skillowave.industry.v1'
const empty: IndustryActivity = { savedChallenges: [], joinedChallenges: [], savedOpportunities: [], registrations: [] }
const challengeIds = new Set(challenges.map(item => item.id))
const opportunityIds = new Set(opportunities.map(item => item.id))
const allowedIds: Record<keyof IndustryActivity, Set<string>> = {
  savedChallenges: challengeIds, joinedChallenges: challengeIds, savedOpportunities: opportunityIds, registrations: opportunityIds,
}

export function loadIndustryActivity(): IndustryActivity {
  try {
    const raw: unknown = JSON.parse(studentStorage.getItem(storageKey) ?? '{}')
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return empty
    const stored = raw as Record<string, unknown>
    const ids = (key: keyof IndustryActivity) => {
      const list = stored[key]
      return Array.isArray(list) ? [...new Set(list.filter((item): item is string => typeof item === 'string' && allowedIds[key].has(item)))] : []
    }
    return { savedChallenges: ids('savedChallenges'), joinedChallenges: ids('joinedChallenges'), savedOpportunities: ids('savedOpportunities'), registrations: ids('registrations') }
  } catch {
    return empty
  }
}

export function saveIndustryActivity(activity: IndustryActivity) {
  try {
    studentStorage.setItem(storageKey, JSON.stringify(activity))
  } catch {
    // Industry activity remains available in memory if storage is unavailable.
  }
}

export function updateIndustryActivity(activity: IndustryActivity, key: keyof IndustryActivity, id: string) {
  if (!allowedIds[key].has(id)) return activity
  if (!activity[key].includes(id)) return { ...activity, [key]: [...activity[key], id] }
  if (key === 'savedChallenges' || key === 'savedOpportunities') {
    return { ...activity, [key]: activity[key].filter(item => item !== id) }
  }
  return activity
}
