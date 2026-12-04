import type { EvidenceProject, Passport, PassportSkill } from '../passport/passport-data'
import { publicEvidenceMethods, sharedItems } from '../passport/shared-passport'
import { sampleReviewerNote } from '../projects/project-evaluation'

export type TalentProfile = {
  id: string
  source: 'sample' | 'passport'
  name?: string
  career?: string
  intro?: string
  skills: string[]
  projects: { title: string; description: string; category: string; methods: string[]; feedback?: string }[]
  achievements: { title: string; issuer: string }[]
  contact: { label: string; value: string }[]
  challenges?: string[]
  availability?: string
}

export function discoverablePassport(passport: Passport, skills: PassportSkill[], projects: EvidenceProject[]): TalentProfile | null {
  const { profile, sharing, achievements } = passport
  if (!sharing.enabled || !sharing.discoverable) return null
  const shared = sharedItems({ profile, skills, projects, achievements, sharing })
  if (!shared.identity && !shared.skills.length && !shared.projects.length && !shared.achievements.length && !shared.contact.length) return null

  return {
    id: 'local-passport',
    source: 'passport',
    name: shared.identity ? profile.name : undefined,
    career: shared.identity ? profile.career : undefined,
    intro: shared.identity ? profile.intro : undefined,
    skills: shared.skills.map(skill => skill.name),
    projects: shared.projects.map(({ project, progress }) => ({
      title: project.title, description: project.description,
      category: project.categories.find(category => !['Recommended for you', 'Academic applications'].includes(category)) ?? 'Academic applications',
      methods: publicEvidenceMethods({ project, progress }), feedback: sampleReviewerNote(project.id),
    })),
    achievements: shared.achievements.map(({ title, issuer }) => ({ title, issuer })),
    contact: shared.contact.map(field => ({ label: field === 'email' ? 'Email address' : 'Website', value: profile[field] })),
  }
}
