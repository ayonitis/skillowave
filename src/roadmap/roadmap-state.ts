import { studentStorage } from '../auth/auth-store'
import { hasProjectEvidence, type EvidenceProject, type PassportSkill } from '../passport/passport-data'
import { careerRoles, type CareerRole, type RoleSkill } from './roadmap-catalog'

export type ActivityProgress = 'In progress' | 'Completed'
export type RoadmapState = { roleId: string; progress: Record<string, Record<string, ActivityProgress>> }
export type SkillAssessment = {
  skill: RoleSkill
  status: 'Demonstrated' | 'Developing' | 'To develop'
  source: string
  evidence: EvidenceProject[]
}

const storageKey = 'skillowave.roadmap.v1'
const defaultState: RoadmapState = { roleId: 'frontend', progress: {} }

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

export function loadRoadmap(): RoadmapState {
  try {
    const saved = record(JSON.parse(studentStorage.getItem(storageKey) ?? '{}'))
    const storedProgress = record(saved.progress)
    const progress: RoadmapState['progress'] = {}
    for (const role of careerRoles) {
      const records = record(storedProgress[role.id])
      const items: Record<string, ActivityProgress> = {}
      for (const activity of role.stages.flatMap(stage => stage.activities)) {
        const status = records[activity.id]
        if (status === 'In progress' || status === 'Completed') items[activity.id] = status
      }
      progress[role.id] = items
    }

    return { roleId: careerRoles.find(role => role.id === saved.roleId)?.id ?? defaultState.roleId, progress }
  } catch {
    return defaultState
  }
}

export function saveRoadmap(state: RoadmapState) {
  try {
    studentStorage.setItem(storageKey, JSON.stringify(state))
  } catch {
    // Roadmap progress remains available in memory if storage is unavailable.
  }
}

const normalize = (name: string) => name.trim().toLowerCase()

export function assessSkills(role: CareerRole, passport: PassportSkill[], entries: EvidenceProject[]): SkillAssessment[] {
  return role.skills.map(skill => {
    const name = normalize(skill.name)
    const matching = passport.find(item => normalize(item.name) === name)
    if (matching?.status === 'Demonstrated' && matching.evidence.length > 0) {
      return {
        skill, status: 'Demonstrated', evidence: matching.evidence,
        source: 'Matching Career Passport skill with supporting project evidence in this demo.',
      }
    }

    const names = new Set([skill.name, ...(skill.aliases ?? [])].map(normalize))
    const work = entries.filter(entry =>
      (entry.progress.status === 'In progress' || entry.progress.status === 'Submitted')
        && entry.project.skills.some(item => names.has(normalize(item))),
    )
    const practice = passport.find(item => names.has(normalize(item.name)) && item.status !== 'Interested')
    if (work.length || practice) {
      return {
        skill, status: 'Developing', evidence: work,
        source: work.length ? 'Associated with current project work. Completion or evaluated evidence is still needed.'
          : 'The Passport lists ' + practice!.name + ' as related practice. Matching demonstrated evidence is still needed.',
      }
    }

    return { skill, status: 'To develop', source: 'No matching evidence or current practice is recorded in your Passport or projects.', evidence: [] }
  })
}

export function recentEvidence(entries: EvidenceProject[]) {
  const timestamp = (entry: EvidenceProject) => Date.parse(entry.progress.completedAt ?? entry.progress.submissions[0]?.submittedAt ?? '')
  return entries.filter(hasProjectEvidence).sort((first, second) => timestamp(second) - timestamp(first)).slice(0, 3)
}

export function updateRoadmapProgress(state: RoadmapState, role: CareerRole, id: string, status: ActivityProgress | undefined): RoadmapState {
  const stage = role.stages.findIndex(item => item.activities.some(activity => activity.id === id))
  if (stage < 0) return state
  const current = state.progress[role.id] ?? {}
  const blocked = role.stages.slice(0, stage).some(item => item.activities.some(activity => current[activity.id] !== 'Completed'))
  if (blocked && status) return state
  const next = { ...current }
  if (status) next[id] = status
  else delete next[id]
  return { ...state, progress: { ...state.progress, [role.id]: next } }
}
