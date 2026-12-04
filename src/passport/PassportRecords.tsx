import { ChevronRight, Plus } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  achievementKinds, skillCategories, type Achievement, type AchievementKind,
  type PassportSkill, type Skill, type SkillCategory, type SkillStatus,
} from './passport-data'
import './passport-records.css'

type SkillProps = {
  skills: PassportSkill[]
  onSave: (skill: Skill) => void
  onOpenProject: (id: string) => void
}

const skillStatuses: SkillStatus[] = ['Interested', 'Developing', 'Demonstrated']

function RecordDialog({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const titleId = useId()

  useEffect(() => {
    if (dialog.current?.open) return
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialog.current?.showModal()
  }, [])

  return (
    <dialog className="passport-record-dialog" ref={dialog} aria-labelledby={titleId} onClose={() => {
      onClose()
      returnFocus.current?.focus()
    }}>
      <h3 id={titleId}>{title}</h3>
      {children}
    </dialog>
  )
}

function closeEditor(event: FormEvent<HTMLFormElement>) {
  event.currentTarget.closest('dialog')?.close()
}

function EditorActions({ subject }: { subject: string }) {
  return (
    <div className="passport-record-actions">
      <button className="button button-secondary compact" type="button" onClick={event => event.currentTarget.closest('dialog')?.close()}>Cancel</button>
      <button className="button button-primary compact" type="submit">Save {subject}</button>
    </div>
  )
}

function SkillEditor({ skill, skills, onSave, onClose }: {
  skill: PassportSkill | null
  skills: PassportSkill[]
  onSave: SkillProps['onSave']
  onClose: () => void
}) {
  const [name, setName] = useState(skill?.name ?? '')
  const [status, setStatus] = useState<SkillStatus>(skill?.status ?? 'Interested')
  const [error, setError] = useState('')
  const sameSkill = skill?.name.toLowerCase() === name.trim().toLowerCase()
  const eligible = sameSkill && !!skill?.evidence.length

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const newName = name.trim()
    if (!newName || skills.some(item => item.id !== skill?.id && item.name.toLowerCase() === newName.toLowerCase())) {
      setError(newName ? 'A skill with that name already exists.' : 'Enter a skill name.')
      event.currentTarget.querySelector('input')?.focus()
      return
    }

    onSave({
      id: skill?.id ?? crypto.randomUUID(),
      name: newName,
      category: data.get('category') as SkillCategory,
      status: status === 'Demonstrated' && !eligible ? 'Developing' : status,
      description: String(data.get('description') ?? '').trim(),
      next: String(data.get('next') ?? '').trim(),
    })
    closeEditor(event)
  }

  return (
    <RecordDialog title={skill ? 'Edit skill' : 'Add skill'} onClose={onClose}>
      <form className="passport-record-form" onSubmit={save}>
        <label>Skill name<input required maxLength={80} value={name} onChange={event => {
          setName(event.target.value)
          setError('')
          if (status === 'Demonstrated' && event.target.value.trim().toLowerCase() !== skill?.name.toLowerCase()) setStatus('Developing')
        }} /></label>
        <label>Category<select name="category" defaultValue={skill?.category ?? skillCategories[0]}>
          {skillCategories.map(category => <option key={category}>{category}</option>)}
        </select></label>
        <label>Status<select value={status} onChange={event => setStatus(event.target.value as SkillStatus)}>
          {skillStatuses.map(value => <option key={value} disabled={value === 'Demonstrated' && !eligible}>{value}</option>)}
        </select></label>
        {!eligible && <p className="passport-record-empty">A demonstrated skill needs completed or evaluated project evidence.</p>}
        <label>Description<textarea name="description" rows={2} maxLength={500} defaultValue={skill?.description} /></label>
        <label>Suggested next step<textarea name="next" rows={2} maxLength={400} defaultValue={skill?.next} /></label>
        {error && <p role="alert">{error}</p>}
        <EditorActions subject="skill" />
      </form>
    </RecordDialog>
  )
}

function SkillRow({ skill, onEdit, onOpenProject }: {
  skill: PassportSkill
  onEdit: () => void
  onOpenProject: SkillProps['onOpenProject']
}) {
  return (
    <li className="passport-record-row">
      <details>
        <summary><ChevronRight size={16} aria-hidden="true" /><span>{skill.name}</span><span className="passport-record-badge" data-status={skill.status}>{skill.status}</span></summary>
        <p>{skill.description || 'No description added.'}</p>
        <dl>
          <div>
            <dt>Supporting evidence</dt>
            <dd>
              {skill.evidence.length ? (
                <ul role="list">
                  {skill.evidence.map(({ project, progress }) => (
                    <li key={project.id}>
                      <strong>{project.title}</strong> · {progress.status}
                      <p>{project.course} · {progress.submissions.length} {progress.submissions.length === 1 ? 'submission' : 'submissions'}</p>
                      <button className="passport-record-link" type="button" onClick={() => onOpenProject(project.id)}>
                        View submissions and sample feedback for {project.title}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : 'No completed or evaluated evidence linked yet.'}
            </dd>
          </div>
          <div><dt>Suggested next step</dt><dd>{skill.next || 'Choose a small project that lets you practice and document this skill.'}</dd></div>
        </dl>
      </details>
      <button className="passport-record-edit" type="button" aria-label={'Edit skill ' + skill.name} onClick={onEdit}>Edit</button>
    </li>
  )
}

export function PassportSkills({ skills, onSave, onOpenProject }: SkillProps) {
  const [editor, setEditor] = useState<PassportSkill | null | undefined>(undefined)

  return (
    <section className="passport-records" aria-labelledby="passport-skills-heading">
      <header className="passport-records-header">
        <div><h2 id="passport-skills-heading">Skills portfolio</h2><p>Open a skill to see its status, coursework, and supporting evidence.</p></div>
        <button className="button button-primary compact" type="button" onClick={() => setEditor(null)}><Plus size={16} aria-hidden="true" /> Add skill</button>
      </header>
      {skillCategories.map(category => {
        const entries = skills.filter(skill => skill.category === category)
        return (
          <section className="passport-record-group" key={category} aria-label={category}>
            <h3>{category}</h3>
            {entries.length ? <ul role="list">{entries.map(skill => (
              <SkillRow key={skill.id} skill={skill} onEdit={() => setEditor(skill)} onOpenProject={onOpenProject} />
            ))}</ul> : <p className="passport-record-empty">No skills added in this category.</p>}
          </section>
        )
      })}
      {editor !== undefined && <SkillEditor skill={editor} skills={skills} onSave={onSave} onClose={() => setEditor(undefined)} />}
    </section>
  )
}

function credentialAddress(raw: string) {
  if (!raw) return ''
  try {
    const address = new URL(raw)
    return ['https:', 'http:'].includes(address.protocol) && !address.username && !address.password ? address.href : ''
  } catch {
    return ''
  }
}

function AchievementEditor({ achievement, onSave, onClose }: {
  achievement: Achievement | null
  onSave: (achievement: Achievement) => void
  onClose: () => void
}) {
  const [attachment, setAttachment] = useState(achievement?.attachment ?? '')
  const [error, setError] = useState('')

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const read = (name: string) => String(data.get(name) ?? '').trim()
    const rawUrl = read('url')
    const url = credentialAddress(rawUrl)
    const title = read('title'), issuer = read('issuer')
    if (!title || !issuer || (rawUrl && !url)) {
      const invalid = !title ? 'title' : !issuer ? 'issuer' : 'url'
      setError(invalid === 'url' ? 'Enter an HTTP or HTTPS credential URL without sign-in details.' : 'Enter a title and issuing organization.')
      const field = event.currentTarget.elements.namedItem(invalid)
      if (field instanceof HTMLElement) field.focus()
      return
    }
    onSave({
      id: achievement?.id ?? crypto.randomUUID(), title, issuer, url, attachment,
      date: read('date'), description: read('description'), kind: read('kind') as AchievementKind,
    })
    closeEditor(event)
  }

  return (
    <RecordDialog title={achievement ? 'Edit achievement' : 'Add achievement'} onClose={onClose}>
      <form className="passport-record-form" onSubmit={save}>
        <label>Type<select name="kind" defaultValue={achievement?.kind ?? achievementKinds[0]}>{achievementKinds.map(kind => <option key={kind}>{kind}</option>)}</select></label>
        <label>Title<input name="title" required maxLength={100} defaultValue={achievement?.title} /></label>
        <label>Issuing organization<input name="issuer" required maxLength={100} defaultValue={achievement?.issuer} /></label>
        <label>Date<input name="date" type="date" defaultValue={achievement?.date} /></label>
        <label>Description<textarea name="description" rows={3} maxLength={600} defaultValue={achievement?.description} /></label>
        <label>Credential URL (optional)<input name="url" type="url" maxLength={1000} defaultValue={achievement?.url} /></label>
        <label>Evidence attachment (optional)<input type="file" onChange={event => {
          const file = event.currentTarget.files?.[0]
          if (file) setAttachment(file.name)
        }} /><small>Only the filename is saved in this browser.</small></label>
        {attachment && <p className="passport-record-file"><span>{attachment}</span> <button className="passport-record-edit" type="button" onClick={() => setAttachment('')}>Remove attachment</button></p>}
        {error && <p role="alert">{error}</p>}
        <EditorActions subject="achievement" />
      </form>
    </RecordDialog>
  )
}

export function PassportAchievements({ achievements, onSave }: { achievements: Achievement[]; onSave: (achievement: Achievement) => void }) {
  const [editor, setEditor] = useState<Achievement | null | undefined>(undefined)

  return (
    <section className="passport-records" aria-labelledby="passport-achievements-heading">
      <header className="passport-records-header">
        <div>
          <h2 id="passport-achievements-heading">Achievements and certifications</h2>
          <p>Record your own credentials, workshops, and accomplishments. Added entries are student-reported. Skillowave does not verify credentials in this demo.</p>
        </div>
        <button className="button button-primary compact" type="button" onClick={() => setEditor(null)}><Plus size={16} aria-hidden="true" /> Add achievement</button>
      </header>
      {achievements.length ? (
        <ul role="list">
          {achievements.map(item => {
            const url = credentialAddress(item.url)
            return (
              <li className="passport-record-row" key={item.id}>
                <div className="passport-record-item">
                  <span className="passport-record-badge">Student-added · Unverified</span>
                  <h3>{item.title}</h3>
                  <p>{item.kind} · {item.issuer}{' · '}{item.date ? <time dateTime={item.date}>{item.date}</time> : 'Date not recorded'}</p>
                  {item.description && <p>{item.description}</p>}
                  {item.attachment && <p>Evidence filename: {item.attachment}</p>}
                  {url && <a className="passport-record-link" href={url} target="_blank" rel="noreferrer">Open student-provided credential link (opens in a new tab)</a>}
                </div>
                <button className="passport-record-edit" type="button" aria-label={'Edit achievement ' + item.title} onClick={() => setEditor(item)}>Edit</button>
              </li>
            )
          })}
        </ul>
      ) : <p className="passport-record-empty">No achievements or certifications added. Completed Skillowave projects appear in Project Portfolio.</p>}
      {editor !== undefined && <AchievementEditor achievement={editor} onSave={onSave} onClose={() => setEditor(undefined)} />}
    </section>
  )
}
