export const workspacePages = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'planner', label: 'Academic Planner' },
  { id: 'mentor', label: 'AI Mentor' },
  { id: 'projects', label: 'Mini-Projects' },
  { id: 'roadmap', label: 'Career Roadmap' },
  { id: 'passport', label: 'Career Passport' },
  { id: 'portfolio', label: 'CV & Portfolio' },
  { id: 'industry', label: 'Industry Hub' },
  { id: 'settings', label: 'Settings' },
] as const

export type WorkspacePage = (typeof workspacePages)[number]['id']
type Priority = 'High' | 'Normal'
type ScheduledItem = { id: string; title: string; course: string; date: string; due: string; priority?: Priority }
type WeekItem = ScheduledItem & { kind: 'Assignment' | 'Exam' | 'Study session' | 'Project deadline' }
type Task = ScheduledItem & { priority: Priority; completed: boolean }

export const student = {
  name: 'Maya Rahman',
  firstName: 'Maya',
  initials: 'MR',
  institution: 'Example University',
  department: 'Computer Science',
  semester: '4th Semester',
}

export const weekItems: WeekItem[] = [
  { id: 'queues', kind: 'Assignment', title: 'Queue implementation', course: 'Data Structures', date: '2026-12-07', due: 'Mon, Dec 7', priority: 'Normal' },
  { id: 'css', kind: 'Study session', title: 'Responsive layout practice', course: 'Web Development', date: '2026-12-08', due: 'Tue, Dec 8' },
  { id: 'hci-exam', kind: 'Exam', title: 'Interaction design quiz', course: 'Human–Computer Interaction', date: '2026-12-10', due: 'Thu, Dec 10', priority: 'High' },
  { id: 'prototype', kind: 'Project deadline', title: 'Submit the route prototype', course: 'Campus Navigation Redesign', date: '2026-12-11', due: 'Fri, Dec 11', priority: 'Normal' },
]

export const learning = {
  course: 'Web Development',
  completed: 7,
  total: 10,
  skills: [{ name: 'Responsive CSS', progress: 70 }, { name: 'JavaScript DOM', progress: 50 }],
  recent: ['Completed the CSS Grid exercise', 'Reviewed common DOM events'],
  next: 'Practice keyboard focus on an interactive campus map.',
}

export const project = {
  name: 'Campus Navigation Redesign',
  objective: 'Help first-time visitors find their way around a university campus.',
  stage: 'Prototyping',
  progress: 60,
  deliverable: 'A clickable route from the west entrance to the library',
  effort: 'About 90 minutes',
  evidence: ['Campus route user flow', 'Low-fidelity wayfinding wireframes', 'Prototype and a short design rationale'],
}

export const roadmap = {
  role: 'Frontend Developer',
  completed: 2,
  total: 5,
  ready: ['Semantic HTML', 'CSS layout'],
  developing: ['JavaScript fundamentals', 'Responsive design'],
  next: 'Accessible forms and keyboard interactions',
}

export const tasks: Task[] = [
  { id: 'queues', title: 'Finish the queue implementation', course: 'Data Structures', date: '2026-12-07', due: 'Dec 7', priority: 'Normal', completed: false },
  { id: 'css', title: 'Review CSS Grid notes', course: 'Web Development', date: '2026-12-08', due: 'Dec 8', priority: 'Normal', completed: true },
  { id: 'quiz', title: 'Practice interaction design questions', course: 'Human–Computer Interaction', date: '2026-12-09', due: 'Dec 9', priority: 'High', completed: false },
  { id: 'prototype', title: 'Submit the route prototype', course: 'Campus Navigation Redesign', date: '2026-12-11', due: 'Dec 11', priority: 'Normal', completed: false },
]

export const notifications = [
  { id: 'quiz', title: 'Interaction design quiz', detail: 'Sample reminder · Thu, Dec 10' },
  { id: 'prototype', title: 'Campus route prototype', detail: 'Sample project deadline · Fri, Dec 11' },
]
