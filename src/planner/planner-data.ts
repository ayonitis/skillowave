export type Course = { id: string; name: string; code: string }
export type Assignment = { id: string; title: string; courseId: string; date: string; priority: 'Normal' | 'High'; completed: boolean; description: string }
export type Exam = { id: string; courseId: string; date: string; type: string; status: 'Not started' | 'Preparing' | 'Ready' }
export type StudySession = { id: string; title: string; courseId: string; date: string; time: string; minutes: number; objective: string; completed: boolean }
export type PlannerData = { courses: Course[]; assignments: Assignment[]; exams: Exam[]; sessions: StudySession[] }
export type RecordKind = keyof PlannerData
export type PlannerRecord = Course | Assignment | Exam | StudySession

export const sampleWeek = '2026-12-07'
export const weeklyMinutes = 360

export const initialPlannerData: PlannerData = {
  courses: [
    { id: 'ds', name: 'Data Structures', code: 'CS 220' },
    { id: 'db', name: 'Database Management Systems', code: 'CS 240' },
    { id: 'oop', name: 'Object-Oriented Programming', code: 'CS 250' },
    { id: 'math', name: 'Discrete Mathematics', code: 'MATH 210' },
  ],
  assignments: [
    { id: 'queues', title: 'Queue implementation', courseId: 'ds', date: '2026-12-09', priority: 'High', completed: false, description: 'Implement a queue and explain its time complexity.' },
    { id: 'schema', title: 'Normalize a registration schema', courseId: 'db', date: '2026-12-11', priority: 'Normal', completed: false, description: 'Identify keys and bring the enrollment schema to third normal form.' },
  ],
  exams: [
    { id: 'logic', courseId: 'math', date: '2026-12-11', type: 'Quiz', status: 'Preparing' },
  ],
  sessions: [
    { id: 'revise', title: 'Review relational models', courseId: 'db', date: '2026-12-07', time: '14:00', minutes: 60, objective: 'Draw a schema for a course registration system.', completed: true },
    { id: 'practice', title: 'Practice induction proofs', courseId: 'math', date: '2026-12-10', time: '15:30', minutes: 45, objective: 'Write and check three base cases and induction steps.', completed: false },
  ],
}

type FixedEvent = { id: string; title: string; courseId: string; date: string; time: string; kind: 'Class' | 'Project work'; detail: string }
export const fixedSchedule: FixedEvent[] = [
  { id: 'lecture-ds', title: 'Queues and deques', courseId: 'ds', date: '2026-12-07', time: '09:30', kind: 'Class', detail: 'Lecture on queue operations and common applications.' },
  { id: 'lecture-db', title: 'Relational database design', courseId: 'db', date: '2026-12-08', time: '11:00', kind: 'Class', detail: 'Work through primary keys, relationships, and normalization.' },
  { id: 'lecture-oop', title: 'Interfaces and composition', courseId: 'oop', date: '2026-12-09', time: '10:00', kind: 'Class', detail: 'Compare interfaces and composition with inheritance.' },
  { id: 'campus', title: 'Campus Navigation Redesign', courseId: '', date: '2026-12-11', time: '14:00', kind: 'Project work', detail: 'Polish the route prototype and submit it by the end of the session.' },
]

export function addDays(date: string, days: number) {
  const result = new Date(date + 'T00:00:00Z')
  result.setUTCDate(result.getUTCDate() + days)
  return result.toISOString().slice(0, 10)
}

export function formatDate(date: string, options: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' }) {
  return new Intl.DateTimeFormat('en', { ...options, timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'))
}

export function courseName(courses: Course[], id: string) {
  return id ? courses.find(course => course.id === id)?.name ?? 'Removed course' : 'Independent study'
}

export function fallsInWeek(date: string, week: string) {
  return date >= week && date <= addDays(week, 6)
}
