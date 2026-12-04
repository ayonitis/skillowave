import { courseName, fallsInWeek, fixedSchedule, formatDate, sampleWeek, type PlannerData } from '../planner/planner-data'
import { opportunities } from '../industry/industry-data'
import { student } from './data'
import type { Profile } from '../passport/passport-data'

export function workspaceStudent(profile: Profile) {
  const name = profile.name.trim() || student.name
  const parts = name.split(/\s+/)
  return {
    name, firstName: parts[0], initials: parts.slice(0, 2).map(part => part[0]).join('').toUpperCase(),
    institution: profile.institution || student.institution, department: profile.department || student.department,
    semester: profile.semester || student.semester,
  }
}

type WorkItem = {
  id: string; title: string; course: string; date: string; due: string
  kind: 'Assignment' | 'Exam' | 'Study session' | 'Project deadline'
  priority?: 'Normal' | 'High'; completed?: boolean; taskKind?: 'assignments' | 'sessions'
}

export function weeklyWorkload(data: PlannerData, projectCompleted = false): WorkItem[] {
  function related(courseId: string) {
    return courseName(data.courses, courseId)
  }
  const items: Omit<WorkItem, 'due'>[] = [
    ...data.assignments.map((item): Omit<WorkItem, 'due'> => ({
      ...item, course: related(item.courseId), kind: 'Assignment', taskKind: 'assignments',
    })),
    ...data.exams.map((item): Omit<WorkItem, 'due'> => ({
      ...item, title: item.type, course: related(item.courseId), kind: 'Exam',
    })),
    ...data.sessions.map((item): Omit<WorkItem, 'due'> => ({
      ...item, course: related(item.courseId), kind: 'Study session', taskKind: 'sessions',
    })),
    ...fixedSchedule.filter(item => item.kind === 'Project work' && !projectCompleted).map((item): Omit<WorkItem, 'due'> => ({
      ...item, title: 'Submit the route prototype', course: item.title, kind: 'Project deadline',
    })),
  ]

  return items.filter(item => fallsInWeek(item.date, sampleWeek)).sort((left, right) => left.date.localeCompare(right.date))
    .map(item => ({ ...item, due: formatDate(item.date) }))
}

export function careerOpportunity(role: string) {
  return opportunities.find(item => item.career === role)
}
