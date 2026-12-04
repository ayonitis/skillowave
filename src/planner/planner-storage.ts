import { studentStorage } from '../auth/auth-store'
import { initialPlannerData, type Assignment, type Course, type Exam, type PlannerData, type StudySession } from './planner-data'
import { isRoadmapDate } from './roadmap-planning'

export const plannerStorageKey = 'skillowave.planner.v1'
export const plannerDismissedStorageKey = 'skillowave.planner-dismissed.v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isText(value: unknown, maxLength: number, required = true): value is string {
  return typeof value === 'string' && value.length <= maxLength && (!required || value.trim().length > 0)
}

function isDate(value: unknown): value is string {
  return typeof value === 'string' && isRoadmapDate(value)
}

function isCourse(value: unknown): value is Course {
  return isRecord(value) && isText(value.id, 120) && isText(value.name, 100) && isText(value.code, 24)
}

function isAssignment(value: unknown): value is Assignment {
  return isRecord(value) && isText(value.id, 120) && isText(value.courseId, 120) && isText(value.title, 120) && isDate(value.date)
    && (value.priority === 'Normal' || value.priority === 'High') && typeof value.completed === 'boolean' && isText(value.description, 500, false)
}

function isExam(value: unknown): value is Exam {
  return isRecord(value) && isText(value.id, 120) && isText(value.courseId, 120) && isDate(value.date)
    && isText(value.type, 60) && (value.status === 'Not started' || value.status === 'Preparing' || value.status === 'Ready')
}

function isSession(value: unknown): value is StudySession {
  return isRecord(value) && isText(value.id, 120) && isText(value.courseId, 120, false) && isText(value.title, 120) && isDate(value.date)
    && typeof value.time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value.time)
    && typeof value.minutes === 'number' && Number.isInteger(value.minutes) && value.minutes >= 5 && value.minutes <= 480
    && typeof value.completed === 'boolean' && isText(value.objective, 300)
}

function readList<T extends { id: string }>(value: unknown, validate: (item: unknown) => item is T, fallback: T[]): T[] {
  if (!Array.isArray(value)) return fallback
  const records = new Map<string, T>()
  for (const entry of value) {
    if (validate(entry) && !records.has(entry.id)) records.set(entry.id, entry)
  }
  return records.size || !value.length ? [...records.values()] : fallback
}

function read(key: string): unknown {
  try {
    return JSON.parse(studentStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    studentStorage.setItem(key, JSON.stringify(value))
  } catch {
    // The planner remains usable for the current session.
  }
}

export function loadPlannerData(): PlannerData {
  const saved = read(plannerStorageKey)
  if (!isRecord(saved)) return initialPlannerData

  return {
    courses: readList(saved.courses, isCourse, initialPlannerData.courses),
    assignments: readList(saved.assignments, isAssignment, initialPlannerData.assignments),
    exams: readList(saved.exams, isExam, initialPlannerData.exams),
    sessions: readList(saved.sessions, isSession, initialPlannerData.sessions),
  }
}

export function savePlannerData(data: PlannerData) {
  write(plannerStorageKey, data)
}

export function loadPlannerDismissed(): string[] {
  const saved = read(plannerDismissedStorageKey)
  return Array.isArray(saved) ? [...new Set(saved.filter((entry): entry is string => isText(entry, 120)))] : []
}

export function savePlannerDismissed(dismissed: string[]) {
  write(plannerDismissedStorageKey, dismissed)
}
