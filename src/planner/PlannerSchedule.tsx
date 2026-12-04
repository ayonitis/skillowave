import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { addDays, courseName, fixedSchedule, formatDate, type PlannerData } from './planner-data'
import './planner-schedule.css'

const eventKinds = {
  'Class': 'class',
  'Study session': 'study',
  'Assignment': 'deadline',
  'Exam': 'deadline',
  'Project work': 'project',
} as const

type ScheduleEvent = {
  id: string
  kind: keyof typeof eventKinds
  title: string
  courseId: string
  date: string
  time?: string
  detail: string
  status?: string
}

type ScheduleProps = {
  data: PlannerData
  week: string
  onWeekChange: (week: string) => void
  onStudyEdit: (id?: string, date?: string) => void
}

function displayTime(time: string) {
  const [hour, minute] = time.split(':').map(Number)
  return new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })
    .format(Date.UTC(2000, 0, 1, hour, minute))
}

function weekLabel(start: string, end: string) {
  const from = formatDate(start, { month: 'short', day: 'numeric', ...(start.slice(0, 4) !== end.slice(0, 4) ? { year: 'numeric' } : {}) })
  const to = formatDate(end, { month: 'short', day: 'numeric', year: 'numeric' })
  return from + ' – ' + to
}

export function PlannerSchedule({ data, week, onWeekChange, onStudyEdit }: ScheduleProps) {
  const details = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState<ScheduleEvent | null>(null)
  const days = Array.from({ length: 7 }, (_, offset) => addDays(week, offset))
  const firstDay = days[0]
  const lastDay = days[6]

  function courseLabel(id: string) {
    return id ? courseName(data.courses, id) : 'No course linked'
  }

  const events: ScheduleEvent[] = [
    ...fixedSchedule,
    ...data.assignments.map((assignment): ScheduleEvent => ({
      id: assignment.id, kind: 'Assignment', title: assignment.title, courseId: assignment.courseId,
      date: assignment.date, detail: assignment.description,
      status: assignment.completed ? 'Complete' : 'Open · ' + assignment.priority + ' priority',
    })),
    ...data.exams.map((exam): ScheduleEvent => ({
      id: exam.id, kind: 'Exam', title: exam.type, courseId: exam.courseId,
      date: exam.date, detail: courseLabel(exam.courseId) + ' exam',
      status: exam.status,
    })),
    ...data.sessions.map((session): ScheduleEvent => ({
      id: session.id, kind: 'Study session', title: session.title, courseId: session.courseId,
      date: session.date, time: session.time, detail: session.objective,
      status: session.minutes + ' minutes · ' + (session.completed ? 'Complete' : 'Planned'),
    })),
  ]

  function openEvent(event: ScheduleEvent) {
    setSelected(event)
    details.current?.showModal()
  }

  return (
    <section className="planner-schedule" aria-labelledby="planner-schedule-title">
      <div className="planner-schedule-header">
        <div>
          <h2 id="planner-schedule-title"><CalendarDays size={22} aria-hidden="true" /> Weekly schedule</h2>
          <p className="planner-week-label" aria-live="polite">{weekLabel(firstDay, lastDay)}</p>
        </div>
        <div className="planner-schedule-actions">
          <div className="planner-week-nav" role="group" aria-label="Week navigation">
            <button aria-label="Previous week" type="button" onClick={() => onWeekChange(addDays(week, -7))}>
              <ChevronLeft size={19} aria-hidden="true" />
            </button>
            <button aria-label="Next week" type="button" onClick={() => onWeekChange(addDays(week, 7))}>
              <ChevronRight size={19} aria-hidden="true" />
            </button>
          </div>
          <button className="button button-primary compact" type="button" onClick={() => onStudyEdit(undefined, week)}>
            <Plus size={17} aria-hidden="true" /> Add study session
          </button>
        </div>
      </div>
      <ul className="planner-schedule-legend" role="list" aria-label="Event types">
        <li data-tone="class">Class</li>
        <li data-tone="study">Study session</li>
        <li data-tone="deadline">Deadline or exam</li>
        <li data-tone="project">Project work</li>
      </ul>

      <ol className="planner-calendar" role="list" aria-label="Monday to Sunday">
        {days.map((day) => {
          const dayEvents = events.filter((event) => event.date === day)
            .sort((a, b) => (a.time ?? '24:00').localeCompare(b.time ?? '24:00'))
          return (
            <li className="planner-calendar-day" key={day}>
              <h3><time dateTime={day}>
                {formatDate(day, { weekday: 'short' })}
                <span>{formatDate(day, { day: 'numeric' })}</span>
              </time></h3>
              {dayEvents.length ? (
                <ul className="planner-calendar-events" role="list">
                  {dayEvents.map((event) => (
                    <li key={event.kind + ':' + event.id}>
                      <button type="button" data-tone={eventKinds[event.kind]} className="planner-calendar-event" onClick={() => openEvent(event)}>
                        <span className="planner-event-kind">{event.kind}</span>
                        <strong>{event.title}</strong>
                        {event.time && <time dateTime={event.date + 'T' + event.time}>{displayTime(event.time)}</time>}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <p className="planner-calendar-empty">No events</p>}
            </li>
          )
        })}
      </ol>

      <dialog className="planner-event-dialog" ref={details} aria-labelledby="planner-event-dialog-title">
        <h2 id="planner-event-dialog-title">Event details</h2>
        {selected && (
          <div className="planner-event-content">
            <p className="planner-event-kind" data-tone={eventKinds[selected.kind]}>{selected.kind}</p>
            <h3>{selected.title}</h3>
            <dl>
              <div><dt>Course</dt><dd>{courseLabel(selected.courseId)}</dd></div>
              <div><dt>When</dt><dd><time dateTime={selected.date + (selected.time ? 'T' + selected.time : '')}>
                {formatDate(selected.date, { weekday: 'long', month: 'long', day: 'numeric' })}
                {selected.time ? ' · ' + displayTime(selected.time) : ''}
              </time></dd></div>
              {selected.status && <div><dt>Status</dt><dd>{selected.status}</dd></div>}
            </dl>
            {selected.detail && <p className="planner-event-detail">{selected.detail}</p>}
          </div>
        )}
        <div className="planner-event-dialog-actions">
          <form method="dialog">
            <button className="button button-secondary compact" autoFocus type="submit">Close</button>
          </form>
          {selected?.kind === 'Study session' && (
            <button className="button button-primary compact" type="button" onClick={() => {
              details.current?.close()
              onStudyEdit(selected.id)
            }}>Edit study session</button>
          )}
        </div>
      </dialog>
    </section>
  )
}
