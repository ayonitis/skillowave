import { demoStudentId, type StudentAccount } from '../auth/auth-store'
import { defaultPassport, hasProjectEvidence, passportProjects, passportSkills, safeWebAddress, type Passport } from '../passport/passport-data'
import { loadProjectActivity } from '../projects/project-state'
import type { ApplicationMaterial, ApplicationPacket } from './recruitment-state'

type Group = { label: string; materials: ApplicationMaterial[] }

export function applicationMaterialGroups(account: StudentAccount, passport: Passport, email: string): Group[] {
  const demo = account.id === demoStudentId
  const { profile } = passport
  const entries = passportProjects(loadProjectActivity()).map(entry => ({
    ...entry,
    progress: {
      ...entry.progress,
      submissions: entry.progress.submissions.filter(submission => demo || !submission.id.startsWith('sample-')),
    },
  })).filter(hasProjectEvidence)
  const skills = passportSkills(entries, passport.skills).filter(skill => skill.status === 'Demonstrated' && skill.evidence.length)
  const education = (['institution', 'department', 'semester'] as const)
    .map(key => demo || profile[key] !== defaultPassport.profile[key] ? profile[key].trim() : '').filter(Boolean)
  const introduction = demo || profile.intro !== defaultPassport.profile.intro ? profile.intro.trim() : ''

  return [
    {
      label: 'CV and introduction',
      materials: [
        { id: 'cv', label: 'Career Passport CV', details: [{ label: 'Format', value: 'Your applicant name and the materials selected below are included in this CV preview.' }] },
        ...(education.length ? [{ id: 'education', label: 'Education', details: [{ label: 'Studies', value: education.join(' · ') }] }] : []),
        ...(introduction ? [{ id: 'intro', label: 'Career Passport introduction', details: [{ label: 'Introduction', value: introduction }] }] : []),
      ],
    },
    {
      label: 'Skills with project evidence',
      materials: skills.map(skill => ({
        id: 'skill:' + skill.id, label: skill.name,
        details: [{
          label: 'Evidence',
          value: skill.evidence.length + (skill.evidence.length === 1 ? ' project with supporting evidence' : ' projects with supporting evidence'),
        }],
      })),
    },
    {
      label: 'Portfolio projects and evidence',
      materials: entries.flatMap(({ project, progress }) => {
        const latest = progress.submissions[0]
        const sample = latest.id.startsWith('sample-') ? ' · Sample evidence' : ''
        const submission = [
          { label: 'Repository URL', value: safeWebAddress(latest.github) ? latest.github : '' },
          { label: 'Repository description', value: safeWebAddress(latest.github) ? latest.githubDescription : '' },
          { label: 'Demo video URL', value: safeWebAddress(latest.video) ? latest.video : '' },
          { label: 'Written explanation', value: latest.written },
          { label: 'Archive filename', value: latest.zip },
          { label: 'Screenshot filenames', value: latest.screenshots.join(', ') },
        ].filter(field => field.value.trim())
        return [
          { id: 'project:' + project.id, label: project.title + sample, details: [{ label: 'Project description', value: project.description }] },
          ...(submission.length ? [{ id: 'evidence:' + project.id, label: 'Evidence for ' + project.title + sample, details: submission }] : []),
        ]
      }),
    },
    {
      label: 'Achievements',
      materials: passport.achievements.map(achievement => ({
        id: 'achievement:' + achievement.id, label: achievement.title,
        details: [
          { label: 'Source', value: achievement.issuer + ' · Student-added' },
          { label: 'Description', value: achievement.description },
        ].filter(field => field.value.trim()),
      })),
    },
    {
      label: 'Contact details',
      materials: [
        ...(email.trim() ? [{ id: 'email', label: 'Email address', details: [{ label: 'Email', value: email.trim() }] }] : []),
        ...(safeWebAddress(profile.website) ? [{ id: 'website', label: 'Personal website', details: [{ label: 'Website', value: profile.website }] }] : []),
      ],
    },
  ]
}

export function PacketPreview({ packet }: { packet: ApplicationPacket }) {
  const cv = packet.materials.some(item => item.id === 'cv')
  const materials = packet.materials.filter(item => item.id !== 'cv')
  return (
    <div className="sw-application-packet">
      <section>
        <h3>Applicant</h3>
        <p>{packet.name}</p>
      </section>
      <section>
        <h3>{cv ? 'Career Passport CV and selected materials' : 'Selected materials'}</h3>
        {cv && <p><strong>CV for {packet.name}</strong></p>}
        {materials.length ? (
          <ul className="sw-packet-materials">
            {materials.map(item => (
              <li key={item.id}>
                <strong>{item.label}</strong>
                <dl>{item.details.map(field => <div key={field.label}><dt>{field.label}</dt><dd>{field.value}</dd></div>)}</dl>
              </li>
            ))}
          </ul>
        ) : <p>{cv ? 'Only the applicant name is included.' : 'No additional materials selected.'}</p>}
      </section>
      <section>
        <h3>Motivation statement</h3>
        <p>{packet.motivation || 'No motivation statement provided.'}</p>
      </section>
      {!!packet.answers.length && (
        <section>
          <h3>Screening answers</h3>
          <dl>{packet.answers.map(item => <div key={item.question}><dt>{item.question}</dt><dd>{item.answer}</dd></div>)}</dl>
        </section>
      )}
    </div>
  )
}
