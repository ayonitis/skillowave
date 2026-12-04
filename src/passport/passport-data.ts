import { learning, roadmap, student } from '../dashboard/data'
import { projects, type Project } from '../projects/project-data'
import { getProgress, type ProjectActivity, type ProjectProgress } from '../projects/project-state'

export const skillCategories = ['Frontend Development', 'Programming', 'Database Development', 'Problem Solving', 'UI/UX Design', 'Professional Skills'] as const
export type SkillCategory = (typeof skillCategories)[number]
export type SkillStatus = 'Demonstrated' | 'Developing' | 'Interested'
export type Skill = { id: string; name: string; category: SkillCategory; status: SkillStatus; description: string; next: string }
export type EvidenceProject = { project: Project; progress: ProjectProgress }
export type PassportSkill = Skill & { evidence: EvidenceProject[] }

export const achievementKinds = ['Certification', 'Academic achievement', 'Competition', 'Workshop', 'Training', 'Other'] as const
export type AchievementKind = (typeof achievementKinds)[number]
export type Achievement = { id: string; title: string; issuer: string; date: string; description: string; url: string; attachment: string; kind: AchievementKind }

export type Profile = { name: string; institution: string; department: string; semester: string; career: string; intro: string; email: string; website: string }

export const shareSections = ['profile', 'skills', 'projects', 'achievements', 'contact'] as const
export type ShareSection = (typeof shareSections)[number]
export type Sharing = {
  enabled: boolean
  discoverable: boolean
  token: string
  sections: Record<ShareSection, boolean>
  projectIds: string[]
  skillIds: string[]
  achievementIds: string[]
  contactFields: ('email' | 'website')[]
}

export const cvSections = ['introduction', 'education', 'skills', 'projects', 'achievements', 'contact'] as const
export type CvSection = (typeof cvSections)[number]
export type Passport = {
  profile: Profile
  skills: Skill[]
  achievements: Achievement[]
  featured: string[]
  updatedAt: string
  sharing: Sharing
  cv: Record<CvSection, boolean>
}

export const defaultPassport: Passport = {
  profile: {
    name: student.name, institution: student.institution, department: student.department, semester: student.semester, career: roadmap.role,
    intro: 'Computer Science student interested in building accessible frontend experiences and turning coursework into practical projects.',
    email: '', website: '',
  },
  skills: [],
  achievements: [],
  featured: [],
  updatedAt: '',
  sharing: {
    enabled: false, discoverable: false, token: '', sections: { profile: false, skills: false, projects: false, achievements: false, contact: false },
    projectIds: [], skillIds: [], achievementIds: [], contactFields: [],
  },
  cv: { introduction: true, education: true, skills: true, projects: true, achievements: true, contact: false },
}

export function hasProjectEvidence({ progress }: EvidenceProject) {
  return progress.submissions.length > 0 && (
    progress.status === 'Completed' || (
      progress.status === 'Feedback received' && progress.submissions.some(submission => submission.id.startsWith('sample-'))
    )
  )
}

export function passportProjects(activity: ProjectActivity): EvidenceProject[] {
  return projects.map(project => ({ project, progress: getProgress(activity, project.id) }))
    .filter(entry => entry.progress.status !== 'Not started')
}

function categoryOf(name: string): SkillCategory {
  if (/sql|database|data model/i.test(name)) return 'Database Development'
  if (/css|html|responsive|frontend/i.test(name)) return 'Frontend Development'
  if (/design|ux|visualization/i.test(name)) return 'UI/UX Design'
  if (/problem|algorithm/i.test(name)) return 'Problem Solving'
  return 'Programming'
}

export function passportSkills(entries: EvidenceProject[], edits: Skill[]): PassportSkill[] {
  const baseNames = [...roadmap.ready, ...roadmap.developing, ...learning.skills.map(skill => skill.name), ...entries.flatMap(entry => entry.project.skills)]
  const derived = new Map<string, Skill>()
  for (const name of baseNames) {
    const id = 'catalog-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    derived.set(id, { id, name, category: categoryOf(name), status: 'Developing', description: '', next: '' })
  }

  const overrides = new Map(edits.map(skill => [skill.id, skill]))
  const items = [...derived.values()].map(skill => overrides.get(skill.id) ?? skill)
    .concat(edits.filter(skill => !derived.has(skill.id)))

  const names = new Set<string>()
  return items.filter(skill => {
    const name = skill.name.trim().toLowerCase()
    if (names.has(name)) return false
    names.add(name)
    return true
  }).map(skill => {
    const evidence = entries.filter(entry => hasProjectEvidence(entry) && entry.project.skills.some(name => name.toLowerCase() === skill.name.trim().toLowerCase()))
    const status = !overrides.has(skill.id) && evidence.length ? 'Demonstrated'
      : skill.status === 'Demonstrated' && !evidence.length ? 'Developing' : skill.status
    return { ...skill, status, evidence }
  })
}

export function profileCompletion(profile: Profile) {
  const fields = [profile.name, profile.institution, profile.department, profile.semester, profile.career, profile.intro]
  return { complete: fields.filter(value => value.trim()).length, total: fields.length }
}

export function safeWebAddress(value: string) {
  try {
    const url = new URL(value)
    return (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password
  } catch {
    return false
  }
}
