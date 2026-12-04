import { challenges, opportunities } from '../industry/industry-data'
import { careerRoles } from '../roadmap/roadmap-catalog'
import { projects } from '../projects/project-data'

export type MentorMode = 'tutor' | 'learning' | 'career' | 'project'

export type MentorResponse = {
  heading: string
  intro: string
  steps?: string[]
  code?: string
  next?: string
  project?: boolean
  projectId?: string
}

const normalization: MentorResponse = {
  heading: 'Why normalize a database?',
  intro: 'In your Database Management Systems course, normalization means organizing related facts so you can update one fact in one place. Picture a university spreadsheet that repeats a student’s email for every course they take.',
  steps: [
    'Keep each value atomic. Give each student–course enrollment its own row instead of putting a list of courses in one cell.',
    'Separate facts by what identifies them. Student email belongs with StudentID, and course title belongs with CourseID.',
    'Use an Enrollment table to connect the two. The pair (StudentID, CourseID) identifies an enrollment. If the design tracks retakes, include a term or section as well.',
  ],
  code: 'Students(StudentID, Email)\nCourses(CourseID, Title)\nEnrollments(StudentID, CourseID)',
  next: 'Try it yourself: where would you put a course title, a student email, and an enrollment date? Explain which key each value depends on.',
}

const binarySearch: MentorResponse = {
  heading: 'Binary search on a sorted list',
  intro: 'In Data Structures, binary search narrows a sorted list by inspecting the middle item. After each comparison, the ordering tells you which half you can discard.',
  steps: [
    'For [2, 5, 8, 12, 16], start at the middle value, 8.',
    'To find 12, discard 8 and everything to its left. Keep [12, 16].',
    'In that range, the lower middle is 12. Stop when you find it, or return “not found” when the range is empty.',
  ],
  next: 'Trace the same algorithm for 4. Which range does each comparison leave you with?',
}

const objectOriented: MentorResponse = {
  heading: 'Model a campus route as an object',
  intro: 'A class describes the data and behavior shared by a kind of object. An instance holds its own values. A campus route makes a useful example from your Object-Oriented Programming course.',
  steps: [
    'Pick an object with a clear responsibility. A Route tracks a starting point and destination.',
    'Keep details inside the object. A method can decide what to display using the route’s current values.',
    'Create two route instances. Each object keeps its own destination even though both share the same class.',
  ],
  code: 'class Route {\n  constructor(start, destination) {\n    this.start = start;\n    this.destination = destination;\n  }\n  describe() {\n    return this.start + " → " + this.destination;\n  }\n}',
  next: 'Try a route from the west entrance to the library, then another to the lab. What changes between the two objects?',
}

const lectureQuiz: MentorResponse = {
  heading: 'A practice question from the sample DBMS topic',
  intro: 'I don’t have your lecture notes. Here’s a practice question from the relational design topic in Maya’s sample coursework.',
  steps: [
    'Imagine an enrollment table with StudentID, CourseID, StudentEmail, and EnrollmentDate.',
    'If StudentID and CourseID form a key, which attribute depends only on StudentID?',
    'Explain how moving that attribute into a separate table would make an email update safer.',
  ],
  next: 'Write your reasoning before checking the normalization example. The useful part is explaining the dependency.',
}

const studyPlan: MentorResponse = {
  heading: 'Plan the week around DBMS',
  intro: 'Your sample profile has about 10 study hours per week, and the DBMS assignment is the next responsibility listed in this mentor demo. Start by checking its actual requirements in your planner.',
  steps: [
    'Set aside 3 hours for DBMS. Draft the registration schema, then run two example queries against it.',
    'Use 4 hours for Data Structures, Object-Oriented Programming, and Discrete Mathematics. Put the tougher topic first in each session.',
    'Reserve 2 hours for project practice and 1 hour for catching up or asking a focused question.',
  ],
  next: 'Start with a 30-minute outline: write the assignment goal, list what you know, and circle the first gap to investigate.',
}

const frontendCareer: MentorResponse = {
  heading: 'What to learn next for frontend development',
  intro: 'React fundamentals are a useful next step once you can read and update the DOM with JavaScript. Your campus prototype is a sample of UI design work. JavaScript is still listed as developing, so reinforce it as you move into React.',
  steps: [
    'Build one small interface without a framework. Let the user choose a destination and update the visible route.',
    'Rebuild it with React components, props, and state. Explain what each component owns.',
    'Add keyboard navigation, visible focus, and a useful empty state. Capture the before-and-after decisions in your portfolio.',
  ],
  next: 'Use a working route selector and a short design rationale as evidence. They show what you built and what you tested.',
}

const courseRegistration: MentorResponse = {
  projectId: 'course-registration',
  heading: 'Project idea: Student Course Registration System',
  intro: 'Design a small enrollment system so a student can register for courses and see their enrollments. Use fictional records while applying concepts from Database Management Systems.',
  steps: [
    'Required concepts: relational modeling, normalization, joins, uniqueness, and foreign keys.',
    'Prerequisites: basic SELECT and INSERT statements plus familiarity with primary keys.',
    'Deliverables: an entity–relationship diagram, a SQL schema with sample data, and queries for registration and enrollment lookup.',
    'Estimated effort: about 3 hours. Start with Students, Courses, and Enrollments before considering a frontend.',
    'Skills demonstrated: SQL, data modeling, constraint design, and explaining tradeoffs.',
  ],
  code: 'SELECT Courses.Title\nFROM Enrollments\nJOIN Courses ON Courses.CourseID = Enrollments.CourseID\nWHERE Enrollments.StudentID = 1;',
  next: 'Define the rule for duplicate enrollment and show how a database constraint enforces it.',
}

const campusProject: MentorResponse = {
  projectId: 'campus-navigation',
  heading: 'Project idea: Make campus directions interactive',
  intro: 'Build on Campus Navigation Redesign by letting a first-time visitor choose a destination and read directions without relying on the map alone.',
  steps: [
    'Required concepts: DOM events, state, semantic forms, and keyboard focus.',
    'Prerequisites: basic HTML and CSS plus JavaScript event handlers.',
    'Deliverables: an accessible route selector, two sample routes, and a short test checklist.',
    'Estimated effort: about 2–3 hours. Limit your first pass to one building and its accessible entrance.',
    'Skills demonstrated: JavaScript, UI design, problem solving, and accessible interaction design.',
  ],
  next: 'Try selecting a destination using only the keyboard. Write down where it was clear and where focus or feedback needs work.',
  project: true,
}

const studySession: MentorResponse = {
  heading: 'Turn your planner task into a study session',
  intro: 'This is a prepared study routine. Use the task details and deadline in your planner to tailor it.',
  steps: [
    'Spend 5 minutes reading the task requirements and choosing one result to produce.',
    'Spend 30 minutes on that result. If you get stuck, write down the concept you need to review.',
    'Use the last 10 minutes to check your work and choose a follow-up task before the deadline.',
  ],
  next: 'Write your session objective as something you can check off, such as solving two practice problems.',
}

const fallback: Record<MentorMode, MentorResponse> = {
  tutor: {
    heading: 'Choose a concept to work through',
    intro: 'This demo uses prepared explanations. I don’t have a matching explanation for that question.',
    next: 'Try database normalization, binary search, object-oriented programming, or a practice quiz.',
  },
  learning: {
    heading: 'Choose a starting point for your study plan',
    intro: 'This demo uses the sample profile and can’t review an individual schedule or diagnose where you’re struggling.',
    next: 'Try asking for a weekly study plan or how to prepare for the DBMS assignment.',
  },
  career: {
    heading: 'Start with the sample frontend roadmap',
    intro: 'This demo has prepared frontend guidance. It can’t assess a résumé or verify whether a skill has been demonstrated.',
    next: 'Try asking what to learn next for frontend development, what to learn after JavaScript, or how to document the campus project.',
  },
  project: {
    heading: 'Pick a coursework-to-project example',
    intro: 'This demo has prepared project ideas. It can’t evaluate an original project proposal or inspect a submission.',
    next: 'Try a project using database normalization or applying JavaScript to the campus navigation prototype.',
  },
}

export function answerPrompt(prompt: string, mode: MentorMode): MentorResponse {
  const text = prompt.toLowerCase()
  if (mode === 'project' && text.startsWith('help me prepare for this sample industry challenge: ')) {
    const challenge = challenges.find(item => text.endsWith(': ' + item.title.toLowerCase() + '.'))
    if (challenge) return {
      heading: 'Prepare for ' + challenge.title,
      intro: challenge.description,
      steps: ['Practice ' + challenge.skills.join(', ') + '.', 'Use the sample requirements to scope the work: ' + challenge.requirements[0], 'Review the work against: ' + challenge.evaluation[0]],
      next: 'Start with the first deliverable: ' + challenge.deliverables[0] + '. This is a fictional practice brief.',
    }
  }
  if (mode === 'project' && text.startsWith('help me prepare for this sample opportunity: ')) {
    const opportunity = opportunities.find(item => text.endsWith(': ' + item.title.toLowerCase() + '.'))
    if (opportunity) return {
      heading: 'Prepare for ' + opportunity.title,
      intro: 'Use this fictional listing to practice explaining how your coursework and projects match an opportunity.',
      steps: ['Review the sample eligibility: ' + opportunity.eligibility, 'Choose one project that shows ' + opportunity.skills.join(' or ') + '.', 'Describe what you did, a tradeoff you made, and what you would improve.'],
      next: 'Write a short example you could adapt for a real opportunity. This demo does not send applications or registrations.',
    }
  }
  if (mode === 'career' && text.startsWith('why does ')) {
    const role = careerRoles.find(item => text.includes('matter for a ' + item.title.toLowerCase() + ','))
    const skill = role?.skills.find(item => text.startsWith('why does ' + item.name.toLowerCase() + ' matter'))
    if (role && skill) return {
      heading: skill.name + ' for ' + role.title,
      intro: skill.why,
      next: skill.activity,
    }
  }
  if (mode === 'tutor' && text.startsWith('help me practice ')) {
    const activity = careerRoles.flatMap(role => role.stages.flatMap(stage => stage.activities))
      .find(item => text.endsWith('while working on ' + item.title.toLowerCase() + '.'))
    if (activity) return {
      heading: 'Practice plan: ' + activity.title,
      intro: activity.description,
      steps: ['Set aside about ' + activity.hours + ' hours, or split the work into shorter sessions.', 'Focus on ' + activity.skills.join(', ') + '.'],
      next: 'Record what you tried and one change you would make next time.',
    }
  }
  const isConceptHandoff = mode === 'tutor' && text.startsWith('explain this concept for my project:')
  if (isConceptHandoff) {
    if (text.includes('relational modeling')) return normalization
    if (text.includes('object models')) return objectOriented
    if (text.includes('lifo and fifo')) return {
      heading: 'Choose between a stack and a queue',
      intro: 'A stack is last in, first out. A queue is first in, first out.',
      steps: ['Push A, then B onto a stack. Pop removes B first.', 'Enqueue A, then B. Dequeue removes A first.'],
      next: 'Show each operation as a new state in your visualizer.',
    }
    if (text.includes('user research')) return {
      heading: 'Find out where campus navigation breaks down',
      intro: 'User research starts with observing a real need before deciding what the interface should do.',
      steps: ['Give a first-time visitor a concrete task, such as finding the library.', 'Record where they hesitate and what information they look for.', 'Turn a repeated problem into one requirement for your prototype.'],
      next: 'Write down one observation and the design requirement it suggests.',
    }
  }

  if (mode === 'project' && text.startsWith('help me plan this mini-project:')) {
    const selected = projects.find(project => text.includes(project.title.toLowerCase()))
    if (selected?.id === 'campus-navigation') return campusProject
    if (selected?.id === 'course-registration') return courseRegistration
    if (selected) return {
      heading: 'Plan ' + selected.title,
      projectId: selected.id,
      intro: selected.objective,
      steps: ['Review ' + selected.prerequisites.join(', ') + '.', ...selected.steps.slice(0, 3), 'Budget ' + selected.effort.join('–') + ' hours.'],
      next: 'Start by drafting the first deliverable: ' + selected.deliverables[0] + '.',
    }
  }
  const database = /\b(dbms|sql|relational|normalization|normalisation|normalize|normalise|databases?)\b/.test(text)
  const javascript = /\b(javascript|js|dom)\b/.test(text)
  const projectRequest = /\b(project|mini-project|build|prototype)\b/.test(text)

  if (mode === 'learning' && /\b(plan a study session|plan study time)\b/.test(text)) return database ? studyPlan : studySession
  if (/\b(frontend|front-end|portfolio|react|career)\b/.test(text) || (javascript && /\b(after|next|skills)\b/.test(text))) return frontendCareer
  if (/\b(assignment|deadline|study plan|prioriti[sz]e|schedule my|plan my week|prepare for)\b/.test(text) && (database || mode === 'learning' || /\b(study plan|plan my week)\b/.test(text))) return studyPlan
  if (projectRequest && database) return courseRegistration
  if (projectRequest && (javascript || /\bcampus\b/.test(text))) return campusProject
  if (projectRequest && /\b(coursework|academic concepts?|plan my next)\b/.test(text)) return courseRegistration
  if (database && /\b(normaliz\w*|normalis\w*)\b/.test(text)) return normalization
  if (/\bbinary search\b/.test(text)) return binarySearch
  if (/\b(object[- ]oriented|oop)\b/.test(text)) return objectOriented
  if (/\b(quiz me|practice question)\b/.test(text)) return lectureQuiz
  if (mode === 'career' && /\b(skills|missing|next step)\b/.test(text)) return frontendCareer
  return fallback[mode]
}
