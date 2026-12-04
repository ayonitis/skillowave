export type Company = {
  id: string
  name: string
  mark: string
  category: string
  description: string
  overview: string
  areas: string[]
  skills: string[]
}

export type Challenge = {
  id: string
  companyId: string
  title: string
  description: string
  difficulty: 'Beginner' | 'Intermediate'
  skills: string[]
  deliverables: string[]
  hours: string
  requirements: string[]
  evaluation: string[]
  projectId: string
  handoff: string
}

export type Opportunity = {
  id: string
  companyId: string
  title: string
  type: string
  skills: string[]
  eligibility: string
  location: string
  duration: string
  date: string
  dateLabel: string
  career: string
  challengeId: string
  action: 'Apply' | 'Register'
  description: string
}

export const companies: Company[] = [
  {
    id: 'alderwake',
    name: 'Alderwake Finance',
    mark: 'AF',
    category: 'Financial technology',
    description: 'A fictional product team designing everyday banking tools that are easier to read and use.',
    overview: 'The sample team focuses on balance and transaction experiences for people using different devices and assistive technologies. Its student brief uses synthetic data to practice explaining financial information without connecting to a bank.',
    areas: ['Consumer finance interfaces', 'Accessible payments', 'Design systems'],
    skills: ['Accessibility', 'JavaScript', 'UI Design'],
  },
  {
    id: 'birchspan',
    name: 'Birchspan Learning Studio',
    mark: 'BL',
    category: 'Education technology',
    description: 'A fictional design studio that helps students find campus services at the moment they need them.',
    overview: 'The sample studio works on wayfinding, searchable resource indexes, and student support journeys. Its challenge explores how students can discover relevant services with limited time and information.',
    areas: ['Campus discovery', 'Service design', 'Student support'],
    skills: ['User Research', 'Information Architecture', 'UI Design'],
  },
  {
    id: 'cratewell',
    name: 'Cratewell Supply Systems',
    mark: 'CS',
    category: 'Logistics technology',
    description: 'A fictional operations team building inventory tools for small warehouses.',
    overview: 'The sample team focuses on clear stock movements, reliable records, and workflows that stay useful when shipments are late or items are missing. Its brief is scoped to a single warehouse and fictional stock.',
    areas: ['Inventory operations', 'Internal tools', 'Data quality'],
    skills: ['SQL', 'Database Design', 'Testing'],
  },
  {
    id: 'junction-fern',
    name: 'Junction Fern Mobility',
    mark: 'JF',
    category: 'Transportation analytics',
    description: 'A fictional mobility team that makes transit data easier for planners and riders to interpret.',
    overview: 'The sample team builds small analytical tools for aggregate transit trends. Its student brief focuses on making uncertainty and chart limitations visible without handling identifiable passenger information.',
    areas: ['Transit reporting', 'Data storytelling', 'Service planning'],
    skills: ['Data Cleaning', 'Visualization', 'Data Analysis'],
  },
]

export const challenges: Challenge[] = [
  {
    id: 'accessible-banking',
    companyId: 'alderwake',
    title: 'Build an accessible digital banking dashboard',
    description: 'Prototype a balance and transaction view that works with a keyboard and remains readable on a narrow screen.',
    difficulty: 'Intermediate',
    skills: ['Accessibility', 'JavaScript', 'UI Design'],
    deliverables: ['Responsive dashboard with synthetic balances and transactions', 'Keyboard and focus test notes', 'Short explanation of one accessibility trade-off'],
    hours: '6–8 hours',
    requirements: ['Use fictional account and transaction data.', 'Show an empty or filtered transaction view.', 'Include screenshots and notes describing how to reproduce a keyboard check.'],
    evaluation: ['Can a user understand balances and navigate transactions without a mouse?', 'Do focus and filter states stay clear at narrow widths?', 'Are the data and design assumptions documented?'],
    projectId: 'task-tracker',
    handoff: 'Practice list filtering, state changes, and keyboard interactions in Interactive Task Tracker. Its existing task brief and submissions remain separate from this banking brief.',
  },
  {
    id: 'campus-resources',
    companyId: 'birchspan',
    title: 'Design a university resource discovery experience',
    description: 'Help a new student find relevant campus support by need, including one accessible in-person option.',
    difficulty: 'Beginner',
    skills: ['User Research', 'Information Architecture', 'UI Design'],
    deliverables: ['A discovery flow from need to service', 'Responsive prototype with a useful no-results state', 'One short task-based usability test plan'],
    hours: '4–6 hours',
    requirements: ['Use fictional service hours and contacts.', 'Include at least two paths to the same service.', 'Explain your search or navigation choices.'],
    evaluation: ['Can a first-time student find help without knowing department names?', 'Do the service details answer practical questions about access?', 'Do the choices respond to a clearly stated student need?'],
    projectId: 'campus-navigation',
    handoff: 'Use Campus Navigation Redesign to practice student wayfinding and usable route information. Its route prototype is related practice, while the resource directory is a separate brief.',
  },
  {
    id: 'inventory-management',
    companyId: 'cratewell',
    title: 'Develop a small inventory management system',
    description: 'Model stock movements and test the rules that prevent an item from being oversold.',
    difficulty: 'Intermediate',
    skills: ['SQL', 'Database Design', 'Testing'],
    deliverables: ['Small schema for items and stock movements', 'Queries for current and low stock', 'Test cases for invalid quantities and overselling'],
    hours: '6–9 hours',
    requirements: ['Use a single fictional warehouse and synthetic records.', 'Document how receipts and dispatches change stock.', 'Show a failing case and how your model handles it.'],
    evaluation: ['Does the schema represent stock movements clearly?', 'Can a reviewer reproduce the queries and boundary cases?', 'Are integrity constraints and their limits explained?'],
    projectId: 'course-registration',
    handoff: 'Practice keys, relational constraints, and boundary tests in Student Course Registration System. That enrollment project is a related exercise, while inventory has a different data model.',
  },
  {
    id: 'transit-visualization',
    companyId: 'junction-fern',
    title: 'Create a data visualization for public transport usage',
    description: 'Explain a weekday ridership pattern from a small synthetic dataset using one readable, accessible chart.',
    difficulty: 'Intermediate',
    skills: ['Data Cleaning', 'Visualization', 'Data Analysis'],
    deliverables: ['Cleaned aggregate dataset with a data dictionary', 'Annotated chart and text alternative', 'Short interpretation covering missing values and limitations'],
    hours: '5–7 hours',
    requirements: ['Use synthetic aggregate counts with no passenger details.', 'Specify the chart units and time window.', 'Distinguish missing observations from zero ridership.'],
    evaluation: ['Is the chart interpretable without relying on color?', 'Do the summaries match the source data?', 'Does the interpretation avoid conclusions the data cannot support?'],
    projectId: 'data-structures-visualizer',
    handoff: 'Practice visual explanations and clear state changes in Data Structures Visualizer. The hands-on visualizer covers stacks and queues, while the transit brief uses aggregate time-series data.',
  },
]

export const opportunities: Opportunity[] = [
  {
    id: 'software-internship',
    companyId: 'alderwake',
    title: 'Software Development Internship',
    type: 'Software development internship',
    skills: ['JavaScript', 'Accessibility', 'Testing'],
    eligibility: 'Students who can explain one interactive project and show a basic keyboard or unit test.',
    location: 'Remote · flexible hours',
    duration: '10 weeks · part time',
    date: '2027-01-22',
    dateLabel: 'Demo application deadline',
    career: 'Frontend Developer',
    challengeId: 'accessible-banking',
    action: 'Apply',
    description: 'Practice building and testing small interface changes for a synthetic finance product.',
  },
  {
    id: 'design-internship',
    companyId: 'birchspan',
    title: 'UI/UX Design Internship',
    type: 'UI/UX design internship',
    skills: ['User Research', 'Information Architecture', 'UI Design'],
    eligibility: 'Students with a portfolio example that explains a user need and a design decision.',
    location: 'Remote · hybrid demo schedule',
    duration: '8 weeks · part time',
    date: '2027-01-29',
    dateLabel: 'Demo application deadline',
    career: 'UI/UX Designer',
    challengeId: 'campus-resources',
    action: 'Apply',
    description: 'Explore a resource discovery journey, then present a small prototype and the reasoning behind it.',
  },
  {
    id: 'data-internship',
    companyId: 'junction-fern',
    title: 'Data Analysis Internship',
    type: 'Data analysis internship',
    skills: ['Data Cleaning', 'Visualization', 'Data Analysis'],
    eligibility: 'Students who can work through a small tabular dataset and explain one chart and its limitations.',
    location: 'Remote',
    duration: '12 weeks · part time',
    date: '2027-02-05',
    dateLabel: 'Demo application deadline',
    career: 'Data Analyst',
    challengeId: 'transit-visualization',
    action: 'Apply',
    description: 'Turn sample aggregate ride counts into a brief chart and an explanation a nontechnical reader can follow.',
  },
  {
    id: 'sql-workshop',
    companyId: 'cratewell',
    title: 'SQL Constraints in Practice',
    type: 'Technical workshop',
    skills: ['SQL', 'Database Design', 'Testing'],
    eligibility: 'Open to students who have written a SELECT query. No prior operations experience is expected.',
    location: 'Online workshop',
    duration: '90 minutes',
    date: '2026-12-16',
    dateLabel: 'Demo workshop date',
    career: 'Backend Developer',
    challengeId: 'inventory-management',
    action: 'Register',
    description: 'Use a fictional inventory scenario to test data integrity with keys, constraints, and invalid inputs.',
  },
  {
    id: 'design-mentorship',
    companyId: 'birchspan',
    title: 'Portfolio Design Review Session',
    type: 'Industry mentorship',
    skills: ['UI Design', 'User Research', 'Technical Writing'],
    eligibility: 'Bring one project screenshot or sketch and a specific question about how to present the result.',
    location: 'Online group session',
    duration: '45 minutes',
    date: '2026-12-21',
    dateLabel: 'Demo session date',
    career: 'UI/UX Designer',
    challengeId: 'campus-resources',
    action: 'Register',
    description: 'Walk through a project story with a fictional mentor and practice describing the evidence behind a design decision.',
  },
  {
    id: 'data-storytelling-track',
    companyId: 'junction-fern',
    title: 'Sponsored Data Storytelling Track',
    type: 'Sponsored learning track',
    skills: ['Visualization', 'Data Analysis', 'Technical Writing'],
    eligibility: 'Open to students who can set aside about two hours per week and explain why they chose a chart.',
    location: 'Online · self-paced',
    duration: '4 weeks',
    date: '2027-01-12',
    dateLabel: 'Demo enrollment deadline',
    career: 'Data Analyst',
    challengeId: 'transit-visualization',
    action: 'Register',
    description: 'Follow a sample practice track on chart selection, readable annotation, and explaining data limits. This listing is a fictional sponsorship example.',
  },
]

export function formatIndustryDate(value: string) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value + 'T00:00:00Z'))
}
