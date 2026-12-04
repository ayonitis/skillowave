import { addDays, fallsInWeek, fixedSchedule, weeklyMinutes, type PlannerData, type StudySession } from './planner-data'

export const roadmapSessionPrefix = 'roadmap:'

export function isRoadmapDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= '1900-01-01' && value <= '9998-12-31'
    && Number.isFinite(Date.parse(value + 'T00:00:00Z'))
    && new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value
}

export function mondayOf(date: string) {
  const day = new Date(date + 'T00:00:00Z').getUTCDay()
  return addDays(date, -((day + 6) % 7))
}

function timeInMinutes(value: string) {
  const [hours, minutes] = value.split(':').map(Number)
  return hours * 60 + minutes
}

export function validateRoadmapSession(data: PlannerData, session: StudySession) {
  if (!isRoadmapDate(session.date)) return 'Choose a valid date from 1900 to 9998.'
  const start = timeInMinutes(session.time)
  const end = start + session.minutes
  if (end > 24 * 60) return 'Choose a session time and duration that end on the same day.'

  const occupied = [
    ...fixedSchedule.map(event => ({ ...event, minutes: 60 })),
    ...data.sessions.filter(item => item.id !== session.id),
  ]
  const day = Date.parse(session.date + 'T00:00:00Z')
  const conflict = occupied.find(item => {
    const offset = (Date.parse(item.date + 'T00:00:00Z') - day) / 60000
    const occupiedStart = timeInMinutes(item.time) + offset
    return occupiedStart < end && occupiedStart + item.minutes > start
  })
  return conflict ? 'This session overlaps “' + conflict.title + '”. Choose a different time.' : ''
}

export function workloadFor(data: PlannerData, date: string, sessionId?: string) {
  const week = mondayOf(date)
  const planned = data.sessions.reduce((total, item) => total + (item.id !== sessionId && fallsInWeek(item.date, week) ? item.minutes : 0), 0)
  const deadlines = data.assignments.filter(item => item.date === date && !item.completed).map(item => item.title)
    .concat(data.exams.filter(item => item.date === date).map(item => item.type))
  return { planned, budget: weeklyMinutes, deadlines }
}

export type RoadmapHandoff = {
  activityId: string
  title: string
  objective: string
  date: string
  minutes: number
}
