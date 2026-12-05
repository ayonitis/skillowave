export const workspacePages = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'planner', label: 'Academic Planner' },
  { id: 'mentor', label: 'AI Mentor' },
  { id: 'projects', label: 'Mini-Projects' },
  { id: 'roadmap', label: 'Career Roadmap' },
  { id: 'passport', label: 'Career Passport' },
  { id: 'portfolio', label: 'CV & Portfolio' },
  { id: 'jobs', label: 'Job Recruitment' },
  { id: 'invitations', label: 'Invitations' },
  { id: 'settings', label: 'Settings' },
] as const

export type WorkspacePage = (typeof workspacePages)[number]['id']
export const student = {
  name: 'Maya Rahman',
  firstName: 'Maya',
  initials: 'MR',
  institution: 'Example University',
  department: 'Computer Science',
  semester: '4th Semester',
}

export const learning = {
  course: 'Frontend practice',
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
