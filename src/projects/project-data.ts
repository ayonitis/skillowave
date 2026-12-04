export const projectCategories = [
  'Recommended for you',
  'Academic applications',
  'Frontend development',
  'Backend development',
  'Data and databases',
  'Problem solving',
] as const

export type ProjectCategory = (typeof projectCategories)[number]

export type Project = {
  id: string
  title: string
  description: string
  difficulty: 'Beginner' | 'Intermediate'
  effort: [number, number]
  categories: ProjectCategory[]
  course: string
  skills: string[]
  objective: string
  problem: string
  outcome: string
  why: string
  prerequisites: string[]
  concepts: string[]
  requiredSkills: string[]
  steps: string[]
  deliverables: string[]
}

export const projects: Project[] = [
  {
    id: 'campus-navigation',
    title: 'Campus Navigation Redesign',
    description: 'Make common campus destinations easier to find, from the west entrance to the library.',
    difficulty: 'Beginner',
    effort: [4, 6],
    categories: ['Recommended for you', 'Academic applications', 'Frontend development'],
    course: 'Object-Oriented Programming',
    skills: ['UI Design', 'UX Thinking', 'CSS'],
    objective: 'Redesign a university navigation experience to help students find important campus locations.',
    problem: 'First-time students need understandable directions, including an accessible route, without relying on a complex campus map.',
    outcome: 'A tested, responsive prototype that guides a visitor from a starting point to a selected campus destination.',
    why: 'The project turns an everyday problem into evidence of usable interface design and responsive thinking.',
    prerequisites: ['Basic HTML and CSS', 'Familiarity with reading a campus map'],
    concepts: ['User research', 'Layout design', 'Responsive interfaces'],
    requiredSkills: ['Basic CSS layout', 'Sketching a simple interaction'],
    steps: ['Understand the navigation problem', 'Identify user needs', 'Create the user flow', 'Design the interface', 'Build a responsive prototype', 'Prepare the final submission'],
    deliverables: ['User flow showing the route selection and directions', 'Interface prototype for one campus route', 'Responsive screens for narrow and wide layouts', 'Short explanation of the design decisions and accessibility checks'],
  },
  {
    id: 'course-registration',
    title: 'Student Course Registration System',
    description: 'Turn a course enrollment spreadsheet into a relational model with useful registration queries.',
    difficulty: 'Intermediate',
    effort: [8, 10],
    categories: ['Recommended for you', 'Academic applications', 'Backend development', 'Data and databases'],
    course: 'Database Management Systems',
    skills: ['SQL', 'Database Design', 'Data Modeling'],
    objective: 'Design a simplified system for managing students, courses, registrations, and enrollment records.',
    problem: 'A single spreadsheet duplicates student data and makes it hard to catch repeated enrollments or find courses by student.',
    outcome: 'A small relational schema with fictional records, consistent enrollment constraints, and example queries.',
    why: 'The project makes normalization and constraints visible in a problem students recognize from university life.',
    prerequisites: ['Basic SELECT and INSERT statements', 'Familiarity with primary and foreign keys'],
    concepts: ['Relational modeling', 'Normalization', 'Joins and constraints'],
    requiredSkills: ['Reading a database schema', 'Writing a basic SQL query'],
    steps: ['Define the enrollment rules', 'Sketch the relationships', 'Create the schema and constraints', 'Add fictional sample records', 'Test registration and lookup queries', 'Explain the design choices'],
    deliverables: ['Entity Relationship Diagram for students, courses, and enrollments', 'Relational database schema with keys and constraints', 'SQL queries for registration and course lookup', 'Short technical explanation of the model and one tradeoff'],
  },
  {
    id: 'task-tracker',
    title: 'Interactive Task Tracker',
    description: 'Build a small task workspace that makes adding, filtering, and completing coursework straightforward.',
    difficulty: 'Beginner',
    effort: [5, 7],
    categories: ['Frontend development', 'Academic applications', 'Problem solving'],
    course: 'Object-Oriented Programming',
    skills: ['JavaScript', 'UI Design', 'Problem Solving'],
    objective: 'Build an interactive task tracker with task creation, editing, completion, and filtering.',
    problem: 'Students need quick access to unfinished tasks without losing track of completed work.',
    outcome: 'A responsive tracker with polished task interactions, a clear completed state, and readable source code.',
    why: 'The interface shows how to turn a simple object model into useful state and interactions.',
    prerequisites: ['HTML forms and CSS layout', 'JavaScript arrays and event handlers'],
    concepts: ['Object models', 'State changes', 'Filtering'],
    requiredSkills: ['JavaScript basics', 'Writing a labeled input'],
    steps: ['Define the task model', 'Sketch the interface', 'Add and edit tasks', 'Toggle completion', 'Filter and test empty states', 'Document the implementation'],
    deliverables: ['Responsive task interface', 'Working create, edit, complete, and filter interactions', 'Organized source code with an entry point', 'Short explanation of the state model and test cases'],
  },
  {
    id: 'data-structures-visualizer',
    title: 'Data Structures Visualizer',
    description: 'Make the behavior of stacks and queues easier to understand by showing each operation.',
    difficulty: 'Intermediate',
    effort: [8, 12],
    categories: ['Problem solving', 'Academic applications', 'Frontend development'],
    course: 'Data Structures',
    skills: ['JavaScript', 'Algorithms', 'Visualization'],
    objective: 'Create a visual learning tool that demonstrates how selected data structures operate.',
    problem: 'Students often know the names of operations but have trouble picturing how state changes after each operation.',
    outcome: 'An interactive visualizer that explains stack and queue operations with example sequences.',
    why: 'The tool demonstrates algorithmic reasoning and the ability to explain how data changes over time.',
    prerequisites: ['Stack and queue fundamentals', 'JavaScript functions and DOM events'],
    concepts: ['LIFO and FIFO', 'Operation costs', 'Boundary conditions'],
    requiredSkills: ['JavaScript arrays', 'Tracing an algorithm by hand'],
    steps: ['Choose the operations to demonstrate', 'Implement the data structure logic', 'Create the visual state', 'Connect operation controls', 'Test empty-state behavior', 'Write example use cases'],
    deliverables: ['Visual representation of both data structures', 'Interactive controls that update their state', 'Explanation of the underlying algorithms', 'Example sequences with practical use cases'],
  },
]
