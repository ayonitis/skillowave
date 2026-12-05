import { useEffect, useState } from 'react'
import { mondayOf, roadmapSessionPrefix, type RoadmapHandoff } from './roadmap-planning'
import { PlannerEditor, PlannerRecords } from './PlannerRecords'
import { PlannerSchedule } from './PlannerSchedule'
import { PlanningOverview, StudyBudget } from './PlanningOverview'
import { sampleWeek, type Exam, type PlannerData, type PlannerRecord, type RecordKind, type StudySession } from './planner-data'
import { loadPlannerDismissed, savePlannerDismissed } from './planner-storage'
import './planner.css'

const views = [
  { id: 'overview', label: 'Overview' },
  { id: 'schedule', label: 'Weekly Schedule' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'exams', label: 'Exams' },
  { id: 'sessions', label: 'Study Sessions' },
  { id: 'courses', label: 'Academic Profile' },
] as const

function upsert<T extends { id: string }>(records: T[], record: T) {
  return records.some(item => item.id === record.id) ? records.map(item => item.id === record.id ? record : item) : [...records, record]
}

export function PlannerPage({ onExploreProjects, onAskMentor, handoff, onHandoffConsumed, onScheduleChange, data, setData }: { data: PlannerData; setData: (update: (current: PlannerData) => PlannerData) => Promise<boolean>; onExploreProjects: () => void; onAskMentor: (prompt: string) => void; handoff: RoadmapHandoff | null; onHandoffConsumed: () => void; onScheduleChange: (scheduled: Record<string, string>) => void }) {
  const [view, setView] = useState<(typeof views)[number]['id']>('overview')
  const [week, setWeek] = useState(sampleWeek)
  const [editor, setEditor] = useState<{ kind: RecordKind; id?: string; date: string; roadmap?: RoadmapHandoff } | null>(null)
  const [dismissed, setDismissed] = useState(loadPlannerDismissed)
  const [message, setMessage] = useState('')

  useEffect(() => savePlannerDismissed(dismissed), [dismissed])

  useEffect(() => {
    onScheduleChange(Object.fromEntries(data.sessions
      .filter(session => session.id.startsWith(roadmapSessionPrefix))
      .map(session => [session.id.slice(roadmapSessionPrefix.length), session.date])))
  }, [data.sessions, onScheduleChange])

  useEffect(() => {
    if (!handoff) return
    const existing = data.sessions.find(session => session.id === roadmapSessionPrefix + handoff.activityId)
    setView('sessions')
    setWeek(mondayOf(existing?.date ?? handoff.date))
    setEditor({ kind: 'sessions', id: existing?.id, date: existing?.date ?? handoff.date, roadmap: handoff })
    onHandoffConsumed()
  }, [data.sessions, handoff, onHandoffConsumed])

  function openEditor(kind: RecordKind, id?: string, date = week) {
    setEditor({ kind, id, date })
  }

  async function save(record: PlannerRecord) {
    if (record.id.startsWith(roadmapSessionPrefix) && 'time' in record) setWeek(mondayOf(record.date))
    const saved = await setData(previous => {
      if ('code' in record) return { ...previous, courses: upsert(previous.courses, record) }
      if ('priority' in record) return { ...previous, assignments: upsert(previous.assignments, record) }
      if ('status' in record) return { ...previous, exams: upsert(previous.exams, record) }
      return { ...previous, sessions: upsert(previous.sessions, record) }
    })
    if (!saved) return false
    setMessage(editor?.id ? 'Changes saved.' : 'Added to your planner.')
    setEditor(null)
    return true
  }

  async function remove() {
    if (!editor?.id) return false
    const { kind, id } = editor
    if (!await setData(previous => ({ ...previous, [kind]: previous[kind].filter(record => record.id !== id) }))) return false
    setMessage('Removed from your planner.')
    setEditor(null)
    return true
  }

  function setComplete(kind: 'assignments' | 'sessions', id: string, completed: boolean) {
    setData(previous => ({ ...previous, [kind]: previous[kind].map(record => record.id === id ? { ...record, completed } : record) }))
  }

  function setExamStatus(id: string, status: Exam['status']) {
    setData(previous => ({ ...previous, exams: previous.exams.map(exam => exam.id === id ? { ...exam, status } : exam) }))
  }

  async function scheduleSuggestion({ id, title, courseId, date, time, minutes, objective }: Omit<StudySession, 'completed'>) {
    if (!await save({ id, title, courseId, date, time, minutes, objective, completed: false })) return
    setDismissed(previous => [...previous, id])
    setMessage('Suggested session added to the weekly schedule.')
  }

  return (
    <div className="academic-planner">
      <header className="planner-heading">
        <p className="planner-kicker">Demo workspace · Fictional academic data</p>
        <h1>Academic Planner</h1>
        <p>Organize your coursework and make time to put what you learn into practice.</p>
      </header>
      <nav className="planner-views" aria-label="Planner views">
        {views.map(({ id, label }) => (
          <button key={id} type="button" aria-current={id === view ? 'page' : undefined} onClick={() => setView(id)}>{label}</button>
        ))}
      </nav>
      <p className="sr-only" role="status">{message}</p>
      <div className="planner-view">
        {view === 'overview' ? (
          <PlanningOverview data={data} week={week} dismissed={dismissed} onAccept={scheduleSuggestion} onDismiss={id => {
            setDismissed(previous => [...previous, id])
            setMessage('Suggestion dismissed.')
          }} onOpenSchedule={() => setView('schedule')} onExploreProjects={onExploreProjects} onAskMentor={onAskMentor} />
        ) : view === 'schedule' ? (
          <PlannerSchedule data={data} week={week} onWeekChange={setWeek} onStudyEdit={(id, date) => openEditor('sessions', id, date)} />
        ) : (
          <>
            {view === 'sessions' && <StudyBudget data={data} week={week} onOpenSchedule={() => setView('schedule')} />}
            <PlannerRecords key={view} kind={view} data={data} onEdit={openEditor} onComplete={setComplete} onExamStatus={setExamStatus} />
          </>
        )}
      </div>
      {editor && (
        <PlannerEditor {...editor} data={data} onSave={save} onDelete={remove} onClose={() => setEditor(null)} />
      )}
    </div>
  )
}
