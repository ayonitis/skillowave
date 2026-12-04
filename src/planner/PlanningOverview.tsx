import { ArrowRight, BookOpen, CalendarCheck, Clock3 } from 'lucide-react'
import { addDays, courseName, fallsInWeek, fixedSchedule, formatDate, weeklyMinutes, type PlannerData, type StudySession } from './planner-data'

function minutesLabel(minutes: number) {
  const hours = Math.floor(minutes / 60)
  return [hours ? hours + ' hr' : '', minutes % 60 ? minutes % 60 + ' min' : ''].filter(Boolean).join(' ') || '0 min'
}

export function StudyBudget({ data, week, onOpenSchedule }: { data: PlannerData; week: string; onOpenSchedule?: () => void }) {
  const sessions = data.sessions.filter(session => fallsInWeek(session.date, week))
  const allocations = new Map<string, number>()
  for (const session of sessions) allocations.set(session.courseId, (allocations.get(session.courseId) ?? 0) + session.minutes)
  const planned = sessions.reduce((total, session) => total + session.minutes, 0)
  const completed = sessions.reduce((total, session) => total + (session.completed ? session.minutes : 0), 0)

  return (
    <section className="planner-budget planner-panel" aria-labelledby="study-budget-title">
      <div className="planner-panel-heading"><Clock3 size={19} aria-hidden="true" /><h2 id="study-budget-title">Weekly study time</h2></div>
      <p>Week of {formatDate(week, { month: 'long', day: 'numeric', year: 'numeric' })} · {minutesLabel(weeklyMinutes)} available</p>
      <p className="planner-budget-total"><strong>{minutesLabel(planned)} planned</strong><span>{minutesLabel(completed)} completed</span></p>
      <progress max={weeklyMinutes} value={Math.min(planned, weeklyMinutes)} aria-label="Planned time against available study time" />
      <p>{minutesLabel(Math.abs(weeklyMinutes - planned))} {planned > weeklyMinutes ? 'over the weekly budget' : 'still available'}</p>
      {allocations.size > 0 && (
        <ul role="list" className="planner-allocations" aria-label="Study time by course">
          {[...allocations.entries()].map(([id, minutes]) => <li key={id}><span>{courseName(data.courses, id)}</span><strong>{minutesLabel(minutes)}</strong></li>)}
        </ul>
      )}
      {onOpenSchedule && <button className="planner-text-action" type="button" onClick={onOpenSchedule}>Open weekly schedule <ArrowRight size={16} aria-hidden="true" /></button>}
    </section>
  )
}

type Suggestion = Omit<StudySession, 'completed'> & { reason: string }

function toMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function makeSuggestion(data: PlannerData, week: string, dismissed: string[]): Suggestion | undefined {
  const item = [
    ...data.assignments.filter(assignment => !assignment.completed),
    ...data.exams.filter(exam => exam.status !== 'Ready'),
  ].filter(deadline => fallsInWeek(deadline.date, week) && !dismissed.includes('suggestion-' + deadline.id))
    .sort((first, second) => first.date.localeCompare(second.date))[0]
  const assignment = item && 'priority' in item ? item : undefined
  const exam = item && 'status' in item ? item : undefined
  const id = 'suggestion-' + (item?.id ?? week)
  if (dismissed.includes(id)) return
  const duration = 45
  const busy = [...fixedSchedule.map(event => ({ ...event, minutes: 60 })), ...data.sessions]

  for (let offset = 0; offset < 5; offset++) {
    const date = addDays(week, offset)
    if (item && date > item.date) break
    for (const time of ['15:30', '16:30']) {
      const start = toMinutes(time)
      if (busy.some(event => event.date === date && toMinutes(event.time) < start + duration && toMinutes(event.time) + event.minutes > start)) continue
      return {
        id, date, time, minutes: duration, courseId: item?.courseId ?? '',
        title: assignment ? 'Work on ' + assignment.title : exam ? 'Prepare for the ' + exam.type.toLowerCase() : 'Independent revision',
        objective: assignment ? assignment.description || 'Review the requirements and start the assignment.' : exam ? 'Review the core topics and answer practice questions.' : 'Review lecture notes and list concepts that need more practice.',
        reason: item ? courseName(data.courses, item.courseId) + ' has a deadline on ' + formatDate(item.date) + '.' : 'Your schedule has an open afternoon slot this week.',
      }
    }
  }
}

export function PlanningOverview({ data, week, dismissed, onAccept, onDismiss, onOpenSchedule, onExploreProjects, onAskMentor }: {
  data: PlannerData; week: string; dismissed: string[]; onAccept: (session: Suggestion) => void; onDismiss: (id: string) => void
  onOpenSchedule: () => void; onExploreProjects: () => void; onAskMentor: (prompt: string) => void
}) {
  const suggestion = makeSuggestion(data, week, dismissed)

  return (
    <div className="planner-overview">
      <StudyBudget data={data} week={week} onOpenSchedule={onOpenSchedule} />
      <section className="planner-panel planner-recommendation" aria-labelledby="recommendation-title">
        <div className="planner-panel-heading"><CalendarCheck size={19} aria-hidden="true" /><h2 id="recommendation-title">Make room for progress</h2></div>
        <p>Sample suggestions based on your deadlines and open time.</p>
        {suggestion ? (
          <>
            <p className="planner-suggestion-time">{formatDate(suggestion.date)} · {suggestion.time} · {suggestion.minutes} min · Suggested</p>
            <h3>{suggestion.title}</h3>
            <p>{suggestion.reason}</p>
            <div className="planner-panel-actions">
              <button className="button button-primary compact" type="button" onClick={() => onAccept(suggestion)}>Schedule session</button>
              <button className="button button-secondary compact" type="button" onClick={() => onDismiss(suggestion.id)}>Dismiss suggestion</button>
            </div>
          </>
        ) : <p className="planner-suggestion-time">No more suggestions for this week.</p>}
        <button className="planner-text-action" type="button" onClick={() => onAskMentor(
          suggestion ? 'Help me plan a study session for this task: ' + suggestion.title + '.' : 'Help me plan study time for Database Management Systems.',
        )}>Ask AI Mentor <ArrowRight size={16} aria-hidden="true" /></button>
      </section>
      <section className="planner-panel planner-project" aria-labelledby="planner-project-title">
        <div className="planner-panel-heading"><BookOpen size={19} aria-hidden="true" /><h2 id="planner-project-title">From coursework to project work</h2></div>
        <p>Database Management Systems · Relational database design</p>
        <h3>Student Course Registration System</h3>
        <p>Apply keys, constraints, and normalization to a small enrollment system.</p>
        <dl>
          <div><dt>Suggested deliverable</dt><dd>An entity-relationship diagram, SQL schema, and sample enrollment queries</dd></div>
          <div><dt>Estimated effort</dt><dd>3 hours</dd></div>
          <div><dt>Relevant skills</dt><dd>Data modeling, SQL, and relational constraints</dd></div>
        </dl>
        <button className="planner-text-action" type="button" onClick={onExploreProjects}>Open suggested project <ArrowRight size={16} aria-hidden="true" /></button>
      </section>
    </div>
  )
}
