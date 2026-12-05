import { isRoadmapDate, roadmapSessionPrefix, validateRoadmapSession, workloadFor, type RoadmapHandoff } from './roadmap-planning'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { student } from '../dashboard/data'
import { useUnsavedDraft } from '../workspace/unsaved-draft'
import { courseName, type Assignment, type Course, type Exam, type PlannerData, type RecordKind, type StudySession } from './planner-data'
import './planner-records.css'

const labels = {
  courses: { title: 'Academic profile', singular: 'course', empty: 'Add a course to organize its academic work.' },
  assignments: { title: 'Assignments', singular: 'assignment', empty: 'Add an assignment when you have a deadline to track.' },
  exams: { title: 'Exams', singular: 'exam', empty: 'Add an exam to track how prepared you feel.' },
  sessions: { title: 'Study sessions', singular: 'study session', empty: 'Add a study session to reserve time for focused work.' },
} satisfies Record<RecordKind, { title: string; singular: string; empty: string }>

const examStatuses: Exam['status'][] = ['Not started', 'Preparing', 'Ready']
const dateFormat = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

function RecordDate({ date }: { date: string }) {
  return <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
}

function RecordRow({ title, detail, onEdit, completed, onComplete, children }: {
  title: string
  detail: ReactNode
  onEdit: () => void
  completed?: boolean
  onComplete?: (state: boolean) => void
  children?: ReactNode
}) {
  return (
    <li className="planner-record-row">
      {onComplete && (
        <input className="planner-record-check" type="checkbox" aria-label={'Complete ' + title}
          checked={completed} onChange={event => onComplete(event.currentTarget.checked)} />
      )}
      <div className="planner-record-copy">
        <h3 className={completed ? 'planner-record-completed' : undefined}>{title}</h3>
        <div>{detail}</div>
      </div>
      {children}
      <button className="planner-record-icon" type="button" aria-label={'Edit ' + title} onClick={onEdit}>
        <Pencil size={16} aria-hidden="true" />
      </button>
    </li>
  )
}

type PlannerRecordsProps = {
  kind: RecordKind
  data: PlannerData
  onEdit: (kind: RecordKind, id?: string) => void
  onComplete: (kind: 'assignments' | 'sessions', id: string, completed: boolean) => void
  onExamStatus: (id: string, status: Exam['status']) => void
}

export function PlannerRecords({ kind, data, onEdit, onComplete, onExamStatus }: PlannerRecordsProps) {
  const headingId = useId()
  const { title, singular, empty } = labels[kind]
  let rows: ReactNode

  switch (kind) {
    case 'courses':
      rows = data.courses.map(course => <RecordRow key={course.id} title={course.name} detail={course.code} onEdit={() => onEdit(kind, course.id)} />)
      break
    case 'assignments':
      rows = data.assignments.map(assignment => (
        <RecordRow key={assignment.id} title={assignment.title} completed={assignment.completed}
          detail={<p>{courseName(data.courses, assignment.courseId)} · Due <RecordDate date={assignment.date} />{assignment.description && <span className="planner-record-description">{assignment.description}</span>}</p>}
          onComplete={value => onComplete(kind, assignment.id, value)} onEdit={() => onEdit(kind, assignment.id)}>
          <span className={assignment.priority === 'High' ? 'planner-record-badge planner-record-urgent' : 'planner-record-badge'}>{assignment.priority} priority</span>
        </RecordRow>
      ))
      break
    case 'exams':
      rows = data.exams.map(exam => (
        <RecordRow key={exam.id} title={courseName(data.courses, exam.courseId)}
          detail={<p>{exam.type} · <RecordDate date={exam.date} /></p>} onEdit={() => onEdit(kind, exam.id)}>
          <select aria-label={'Preparation status for ' + courseName(data.courses, exam.courseId)} value={exam.status}
            onChange={event => onExamStatus(exam.id, event.currentTarget.value as Exam['status'])}>
            {examStatuses.map(status => <option key={status}>{status}</option>)}
          </select>
        </RecordRow>
      ))
      break
    case 'sessions':
      rows = data.sessions.map(session => (
        <RecordRow key={session.id} title={session.title} completed={session.completed}
          detail={<p>{courseName(data.courses, session.courseId)} · <RecordDate date={session.date} /> · {session.time} · {session.minutes} min<span className="planner-record-description">{session.objective}</span></p>}
          onComplete={value => onComplete(kind, session.id, value)} onEdit={() => onEdit(kind, session.id)}
        />
      ))
      break
  }

  return (
    <section className="planner-records" aria-labelledby={headingId}>
      <header>
        <div>
          <h2 id={headingId}>{title}</h2>
          {kind === 'courses' && <p>{student.name} · {student.institution} · {student.department} · {student.semester}</p>}
        </div>
        <button className="button button-primary compact" type="button" onClick={() => onEdit(kind)}>
          <Plus size={16} aria-hidden="true" /> Add {singular}
        </button>
      </header>
      {data[kind].length ? <ul role="list" className="planner-record-list">{rows}</ul> : <p className="planner-record-empty">{empty}</p>}
    </section>
  )
}

type PlannerEditorProps = {
  kind: RecordKind
  id?: string
  data: PlannerData
  date: string
  roadmap?: RoadmapHandoff
  onSave: (record: Course | Assignment | Exam | StudySession) => Promise<boolean>
  onDelete: () => Promise<boolean>
  onClose: () => void
}

function CourseField({ courses, courseId, independent }: { courses: Course[]; courseId?: string; independent: boolean }) {
  const hasRemoved = courseId && !courses.some(course => course.id === courseId)
  const hasAvailable = courses.length > 0 || hasRemoved
  return (
    <label>Course
      <select name="course" defaultValue={courseId ?? ''} required={!independent}>
        <option value="" disabled={!independent}>
          {independent ? 'Independent topic' : hasAvailable ? 'Choose a course' : 'Add a course in Academic Profile first'}
        </option>
        {hasRemoved && <option value={courseId}>Removed course</option>}
        {courses.map(course => <option key={course.id} value={course.id}>{course.name}</option>)}
      </select>
    </label>
  )
}

export function PlannerEditor({ kind, id, data, date, roadmap, onSave, onDelete, onClose }: PlannerEditorProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const dialogTitle = useId()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  useUnsavedDraft(dirty)
  const cancelDelete = useRef<HTMLButtonElement>(null)
  const deleteTrigger = useRef<HTMLButtonElement>(null)
  const course = kind === 'courses' ? data.courses.find(record => record.id === id) : undefined
  const assignment = kind === 'assignments' ? data.assignments.find(record => record.id === id) : undefined
  const exam = kind === 'exams' ? data.exams.find(record => record.id === id) : undefined
  const session = kind === 'sessions' ? data.sessions.find(record => record.id === id) : undefined
  const { singular } = labels[kind]
  const [reviewDate, setReviewDate] = useState(session?.date ?? date)
  const [scheduleError, setScheduleError] = useState('')
  const fromRoadmap = !!roadmap || !!session?.id.startsWith(roadmapSessionPrefix)
  const workload = fromRoadmap && isRoadmapDate(reviewDate) ? workloadFor(data, reviewDate, session?.id) : undefined

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  useEffect(() => {
    if (confirmDelete) cancelDelete.current?.focus()
  }, [confirmDelete])

  async function apply(change: () => Promise<boolean>) {
    if (saving) return
    setSaving(true)
    try {
      if (!await change()) setScheduleError('Could not save this change. Check browser storage and try again.')
    } finally {
      setSaving(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const text = (name: string) => String(fields.get(name) ?? '').trim()
    for (const field of Array.from(event.currentTarget.elements)) {
      if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) || !field.required || text(field.name)) continue
      field.setCustomValidity('Please enter a value.')
      field.reportValidity()
      return
    }
    const recordId = id ?? (roadmap ? roadmapSessionPrefix + roadmap.activityId : crypto.randomUUID())
    const common = { id: recordId, courseId: text('course'), date: text('date') }
    if (kind === 'sessions') {
      const entry = { ...common, title: text('title'), time: text('time'), minutes: Number(text('minutes')), objective: text('objective'), completed: session?.completed ?? false }
      const issue = fromRoadmap ? validateRoadmapSession(data, entry) : ''
      if (issue) {
        setScheduleError(issue)
        return
      }
      void apply(() => onSave(entry))
      return
    }
    switch (kind) {
      case 'courses':
        void apply(() => onSave({ id: recordId, name: text('name'), code: text('code') }))
        break
      case 'assignments':
        void apply(() => onSave({ ...common, title: text('title'), priority: text('priority') === 'High' ? 'High' : 'Normal', completed: assignment?.completed ?? false, description: text('description') }))
        break
      case 'exams':
        void apply(() => onSave({ ...common, type: text('type'), status: text('status') as Exam['status'] }))
        break
    }
  }

  return (
    <dialog className="planner-record-dialog" ref={dialog} aria-labelledby={dialogTitle} onClose={onClose}>
      <h2 id={dialogTitle}>{id ? 'Edit ' : 'Add '}{singular}</h2>
      {fromRoadmap && <p>Review your roadmap activity and choose a session time before saving.</p>}
      <form onSubmit={submit} onInput={event => {
        setDirty(true)
        if (scheduleError) setScheduleError('')
        const field = event.target
        if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) field.setCustomValidity('')
      }}>
        {kind === 'courses' ? (
          <>
            <label>Course name<input name="name" required maxLength={100} defaultValue={course?.name} /></label>
            <label>Course code<input name="code" required maxLength={24} defaultValue={course?.code} /></label>
          </>
        ) : (
          <>
            {kind === 'assignments' && <label>Assignment title<input name="title" required maxLength={120} defaultValue={assignment?.title} /></label>}
            {kind === 'sessions' && <label>Session topic<input name="title" required maxLength={120} defaultValue={session?.title ?? roadmap?.title} /></label>}
            <CourseField courses={data.courses} courseId={(assignment ?? exam ?? session)?.courseId} independent={kind === 'sessions'} />
            <label>{kind === 'assignments' ? 'Due date' : kind === 'exams' ? 'Exam date' : 'Session date'}
              <input type="date" name="date" required min="1900-01-01" max="9998-12-31" defaultValue={(assignment ?? exam ?? session)?.date ?? date} onChange={fromRoadmap ? event => setReviewDate(event.currentTarget.value) : undefined} />
            </label>
          </>
        )}
        {kind === 'assignments' && (
          <>
            <label>Priority
              <select name="priority" defaultValue={assignment?.priority ?? 'Normal'}><option>Normal</option><option>High</option></select>
            </label>
            <label>Description<textarea name="description" maxLength={500} rows={3} defaultValue={assignment?.description} /></label>
          </>
        )}
        {kind === 'exams' && (
          <>
            <label>Exam type<input name="type" required maxLength={60} defaultValue={exam?.type} placeholder="Midterm" /></label>
            <label>Preparation status
              <select name="status" defaultValue={exam?.status ?? 'Not started'}>
                {examStatuses.map(status => <option key={status}>{status}</option>)}
              </select>
            </label>
          </>
        )}
        {kind === 'sessions' && (
          <>
            <div className="planner-editor-pair">
              <label>Start time<input type="time" name="time" required defaultValue={session?.time ?? '15:00'} /></label>
              <label>Duration (minutes)<input type="number" name="minutes" required min={5} max={480} defaultValue={session?.minutes ?? roadmap?.minutes ?? 30} /></label>
            </div>
            <label>Session objective<textarea name="objective" required maxLength={300} rows={3} defaultValue={session?.objective ?? roadmap?.objective} /></label>
          </>
        )}
        {workload && (
          <p className="planner-record-description">
            {workload.planned} of {workload.budget} weekly study minutes are already planned.
            {workload.deadlines.length > 0 && ' Same-day deadlines or exams: ' + workload.deadlines.join(', ') + '.'}
          </p>
        )}
        {scheduleError && <p role="alert" className="planner-record-description">{scheduleError}</p>}
        <div className="planner-record-actions">
          {id && kind !== 'exams' && (
            <button type="button" className="planner-record-delete" onClick={() => setConfirmDelete(true)} ref={deleteTrigger}>
              <Trash2 size={16} aria-hidden="true" /> {kind === 'courses' ? 'Remove' : 'Delete'} {singular}
            </button>
          )}
          <button type="button" className="button button-secondary compact" onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit" disabled={saving} className="button button-primary compact">{saving ? 'Saving…' : 'Save ' + singular}</button>
        </div>
        {confirmDelete && (
          <section className="planner-record-confirm" aria-label="Confirm removal">
            <p>{kind === 'courses' ? 'Remove this course? Its linked records will stay in the planner.' : 'Delete this ' + singular + '?'}</p>
            <button ref={cancelDelete} type="button" className="button button-secondary compact" onClick={() => {
              setConfirmDelete(false)
              deleteTrigger.current?.focus()
            }}>Keep {singular}</button>
            <button type="button" className="button button-primary compact" disabled={saving} onClick={async () => {
              await apply(onDelete)
              requestAnimationFrame(() => {
                if (document.activeElement === document.body) document.getElementById('workspace-main')?.focus()
              })
            }}>{kind === 'courses' ? 'Confirm removal' : 'Confirm delete'}</button>
          </section>
        )}
      </form>
    </dialog>
  )
}
