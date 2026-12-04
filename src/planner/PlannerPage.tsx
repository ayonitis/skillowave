import { useState } from 'react'
import { PlannerEditor, PlannerRecords } from './PlannerRecords'
import { PlannerSchedule } from './PlannerSchedule'
import { PlanningOverview, StudyBudget } from './PlanningOverview'
import { initialPlannerData, sampleWeek, type Exam, type PlannerRecord, type RecordKind, type StudySession } from './planner-data'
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

export function PlannerPage({ onExploreProjects, onAskMentor }: { onExploreProjects: () => void; onAskMentor: (prompt: string) => void }) {
  const [view, setView] = useState<(typeof views)[number]['id']>('overview')
  const [week, setWeek] = useState(sampleWeek)
  const [data, setData] = useState(initialPlannerData)
  const [editor, setEditor] = useState<{ kind: RecordKind; id?: string; date: string } | null>(null)
  const [dismissed, setDismissed] = useState<string[]>([])
  const [message, setMessage] = useState('')

  function openEditor(kind: RecordKind, id?: string, date = week) {
    setEditor({ kind, id, date })
  }

  function save(record: PlannerRecord) {
    setData(previous => {
      if ('code' in record) return { ...previous, courses: upsert(previous.courses, record) }
      if ('priority' in record) return { ...previous, assignments: upsert(previous.assignments, record) }
      if ('status' in record) return { ...previous, exams: upsert(previous.exams, record) }
      return { ...previous, sessions: upsert(previous.sessions, record) }
    })
    setMessage(editor?.id ? 'Changes saved.' : 'Added to your planner.')
    setEditor(null)
  }

  function remove() {
    if (!editor?.id) return
    const { kind, id } = editor
    setData(previous => ({ ...previous, [kind]: previous[kind].filter(record => record.id !== id) }))
    setMessage('Removed from your planner.')
    setEditor(null)
  }

  function setComplete(kind: 'assignments' | 'sessions', id: string, completed: boolean) {
    setData(previous => ({ ...previous, [kind]: previous[kind].map(record => record.id === id ? { ...record, completed } : record) }))
  }

  function setExamStatus(id: string, status: Exam['status']) {
    setData(previous => ({ ...previous, exams: previous.exams.map(exam => exam.id === id ? { ...exam, status } : exam) }))
  }

  function scheduleSuggestion({ id, title, courseId, date, time, minutes, objective }: Omit<StudySession, 'completed'>) {
    save({ id, title, courseId, date, time, minutes, objective, completed: false })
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
