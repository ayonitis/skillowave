import type { Achievement, EvidenceProject, PassportSkill, Profile, Sharing } from './passport-data'

export function sharedItems({ profile, skills, projects, achievements, sharing }: {
  profile: Profile; skills: PassportSkill[]; projects: EvidenceProject[]; achievements: Achievement[]; sharing: Sharing
}) {
  const { enabled, sections, skillIds, projectIds, achievementIds, contactFields } = sharing
  return {
    identity: enabled && sections.profile,
    skills: enabled && sections.skills ? skills.filter(item => item.status === 'Demonstrated' && item.evidence.length && skillIds.includes(item.id)) : [],
    projects: enabled && sections.projects ? projects.filter(item => item.progress.status === 'Completed' && projectIds.includes(item.project.id)) : [],
    achievements: enabled && sections.achievements ? achievements.filter(item => achievementIds.includes(item.id)) : [],
    contact: enabled && sections.contact ? contactFields.filter(field => profile[field].trim()) : [],
  }
}

export function publicEvidenceMethods({ progress }: EvidenceProject): string[] {
  const latest = progress.submissions[0]
  if (!latest) return []
  return [
    latest.github ? 'Repository' : '',
    latest.zip ? 'Archive' : '',
    latest.screenshots.length ? 'Screenshots' : '',
    latest.video ? 'Demo video' : '',
    latest.written ? 'Written explanation' : '',
  ].filter(Boolean)
}
