export const employmentTypes = ['Internship', 'Full-time', 'Part-time', 'Contract'] as const
export const workplaces = ['Remote', 'On-site', 'Hybrid'] as const
export const experienceLevels = ['Entry-level', 'Internship', 'Junior', 'Mid-level', 'Senior'] as const

export type JobCompany = {
  name: string
  initials: string
  summary: string
  verification?: 'Not Verified' | 'Pending Verification' | 'Unverified' | 'Verification pending' | 'Verified'
  logo?: string
  industry?: string
  location?: string
  companySize?: string
  website?: string
  linkedin?: string
}

export type Job = {
  id: string
  companyId: string
  title: string
  employmentType: (typeof employmentTypes)[number]
  workplace: (typeof workplaces)[number]
  experienceLevel: (typeof experienceLevels)[number]
  field: string
  location: string
  postedDate: string
  deadline: string
  status: 'open' | 'closed'
  lifecycle?: 'draft' | 'published' | 'closed'
  createdAt?: string
  updatedAt?: string
  requirements?: string[]
  description: string
  responsibilities: string[]
  requiredSkills: string[]
  preferredSkills: string[]
  education: string
  experience: string
  compensation?: string
  openings?: number
  instructions: string
  screeningQuestions: { id: string; prompt: string; required: boolean }[]
  source: 'demo' | 'company'
}

export const companies: Record<string, JobCompany> = {
  'alder-loop': { name: 'Alderloop Studio', initials: 'AL', summary: 'A small product studio designing scheduling and inventory tools for independent retailers.', verification: 'Pending Verification' },
  'tin-canal': { name: 'Tin Canal Systems', initials: 'TC', summary: 'A software team building routing and reporting tools for local logistics operators.', verification: 'Not Verified' },
  'paper-kite': { name: 'Paperkite Learning Lab', initials: 'PL', summary: 'An education design studio researching how first-generation students find campus services.' },
  'reedline': { name: 'Reedline Analytics', initials: 'RA', summary: 'A research and analytics practice helping small service organizations interpret operational data.' },
  'fable-current': { name: 'Fablecurrent Collective', initials: 'FC', summary: 'A creative team producing editorial campaigns and digital materials for independent cultural projects.', verification: 'Not Verified' },
  'estuary': { name: 'Estuary Methods Institute', initials: 'EM', summary: 'An applied research group studying how urban residents use public spaces and services.' },
}

const demo = {
  source: 'demo',
  status: 'open',
  postedDate: '2026-12-01',
  instructions: 'Add a short motivation note and select any relevant work you want to share with this application.',
} as const

export const jobs: Job[] = [
  {
    ...demo, id: 'alderloop-junior-frontend', companyId: 'alder-loop', title: 'Junior Frontend Developer',
    employmentType: 'Full-time', workplace: 'Hybrid', experienceLevel: 'Junior', field: 'Software Engineering',
    location: 'Dhaka, Bangladesh', deadline: '2027-01-09', compensation: 'BDT 38,000–52,000 / month', openings: 2,
    description: 'Help a small product team make an inventory workspace easier to use on mobile and desktop.',
    responsibilities: ['Create reusable UI components from design specifications.', 'Test interactive forms with a keyboard and write clear reproduction notes for issues.'],
    requiredSkills: ['React', 'TypeScript', 'CSS', 'Accessibility'], preferredSkills: ['Git', 'Automated testing'],
    education: 'Computer science coursework or equivalent practical experience.', experience: 'One or more web interfaces you can explain. Student projects are welcome.',
    screeningQuestions: [
      { id: 'interface', prompt: 'Describe one interface you built and a decision you made to improve it.', required: true },
      { id: 'availability', prompt: 'When could you start?', required: false },
    ],
  },
  {
    ...demo, id: 'tincanal-backend-intern', companyId: 'tin-canal', title: 'Backend Developer Intern',
    employmentType: 'Internship', workplace: 'On-site', experienceLevel: 'Internship', field: 'Software Engineering',
    location: 'Chattogram, Bangladesh', deadline: '2026-12-21', compensation: 'BDT 15,000–19,000 / month',
    description: 'Work with a mentor to improve data validation for a delivery operations service.',
    responsibilities: ['Write validation and tests for delivery endpoints.', 'Document how to reproduce and diagnose an import error.'],
    requiredSkills: ['Python', 'SQL', 'REST APIs'], preferredSkills: ['FastAPI', 'Git'],
    education: 'Currently pursuing a technical degree or equivalent study.', experience: 'Coursework and personal projects are welcome.',
    screeningQuestions: [{ id: 'debugging', prompt: 'How would you investigate an API request that fails only for some inputs?', required: false }],
  },
  {
    ...demo, id: 'paperkite-ux-intern', companyId: 'paper-kite', title: 'UI/UX Design Intern',
    employmentType: 'Internship', workplace: 'Hybrid', experienceLevel: 'Internship', field: 'Design',
    location: 'Dhaka, Bangladesh', deadline: '2026-12-28', openings: 1,
    description: 'Help prototype and test a campus services guide for students arriving at university.',
    responsibilities: ['Draft a user flow for finding academic support.', 'Record usability observations and use them to revise a prototype.'],
    requiredSkills: ['UI Design', 'UX Thinking', 'Prototyping'], preferredSkills: ['Accessibility', 'Figma'],
    education: 'Design coursework or independent study in interaction design.', experience: 'A coursework prototype or self-directed design exercise is enough.',
    screeningQuestions: [{ id: 'feedback', prompt: 'Describe how feedback changed one of your design decisions.', required: true }],
  },
  {
    ...demo, id: 'reedline-data-intern', companyId: 'reedline', title: 'Data Analyst Intern',
    employmentType: 'Internship', workplace: 'Remote', experienceLevel: 'Internship', field: 'Data and Analytics',
    location: 'Bangladesh', deadline: '2027-01-08',
    description: 'Assist an analyst with cleaning service records and producing clear weekly summaries.',
    responsibilities: ['Document missing values and clean duplicate entries.', 'Build a chart that explains one finding and its caveats.'],
    requiredSkills: ['SQL', 'Data Cleaning', 'Spreadsheets'], preferredSkills: ['Python', 'Data Visualization'],
    education: 'Coursework in statistics, economics, computing, or a related field.', experience: 'A class assignment with tabular data is sufficient.',
    screeningQuestions: [],
  },
  {
    ...demo, id: 'tincanal-python', companyId: 'tin-canal', title: 'Junior Python Developer',
    employmentType: 'Contract', workplace: 'Remote', experienceLevel: 'Junior', field: 'Software Engineering',
    location: 'Bangladesh', deadline: '2027-01-12', compensation: 'BDT 30,000–42,000 / month',
    description: 'Build import utilities for a three-month reporting project and hand them over to the support team.',
    responsibilities: ['Write maintainable scripts for recurring file imports.', 'Add tests for malformed input and document the recovery process.'],
    requiredSkills: ['Python', 'Git', 'Unit Testing'], preferredSkills: ['Pandas', 'Documentation'],
    education: 'Relevant coursework or equivalent practical learning.', experience: 'Experience maintaining a Python script with tests.',
    screeningQuestions: [{ id: 'script', prompt: 'What would you log when a scheduled import fails?', required: false }],
  },
  {
    ...demo, id: 'fablecurrent-marketing', companyId: 'fable-current', title: 'Digital Marketing Intern',
    employmentType: 'Internship', workplace: 'Remote', experienceLevel: 'Internship', field: 'Marketing',
    location: 'Bangladesh', deadline: '2026-12-20',
    description: 'Support an editorial team with campaign planning and learn how to interpret basic campaign reporting.',
    responsibilities: ['Draft a short content calendar for one campaign.', 'Summarize audience engagement with a clear account of the limits of the data.'],
    requiredSkills: ['Copywriting', 'Content Planning', 'Analytics'], preferredSkills: ['SEO', 'Spreadsheets'],
    education: 'Current student or recent graduate in any discipline.', experience: 'Campus communications or volunteer work is welcome.',
    screeningQuestions: [{ id: 'motivation', prompt: 'What audience would you like to learn to write for?', required: false }],
  },
  {
    ...demo, id: 'fablecurrent-designer', companyId: 'fable-current', title: 'Graphic Designer',
    employmentType: 'Part-time', workplace: 'Hybrid', experienceLevel: 'Entry-level', field: 'Design',
    location: 'Sylhet, Bangladesh', deadline: '2027-01-06', compensation: 'BDT 16,000–21,000 / month',
    description: 'Create clear, accessible posters and social graphics for a monthly series of editorial projects.',
    responsibilities: ['Prepare print and digital assets from a shared layout.', 'Organize editable files and check text contrast before handoff.'],
    requiredSkills: ['Typography', 'Layout Design', 'Visual Design'], preferredSkills: ['Figma', 'Accessibility'],
    education: 'Design study or an equivalent portfolio.', experience: 'A small selection of print or digital work from any context.',
    screeningQuestions: [{ id: 'layout', prompt: 'Which project best shows how you use typography to organize information?', required: true }],
  },
  {
    ...demo, id: 'estuary-research', companyId: 'estuary', title: 'Research Assistant',
    employmentType: 'Part-time', workplace: 'On-site', experienceLevel: 'Entry-level', field: 'Research',
    location: 'Rajshahi, Bangladesh', postedDate: '2026-11-05', deadline: '2026-11-26', status: 'closed',
    description: 'Support a public-space study by organizing research notes and summarizing survey findings.',
    responsibilities: ['Code anonymized interview notes against a research guide.', 'Summarize recurring responses while preserving participant privacy.'],
    requiredSkills: ['Qualitative Research', 'Survey Design', 'Documentation'], preferredSkills: ['Spreadsheets', 'Data Visualization'],
    education: 'Coursework in social science, planning, public policy, or a related field.', experience: 'A methods assignment or research placement is helpful.',
    screeningQuestions: [],
  },
]

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' })

export function formatJobDate(date: string) {
  return dateFormat.format(new Date(date))
}

export function isClosed(job: Job) {
  return job.status === 'closed' || job.lifecycle === 'draft' || job.lifecycle === 'closed' || job.deadline < new Date().toLocaleDateString('sv-SE')
}

export const jobsPath = import.meta.env.BASE_URL + 'student/jobs'
export const applicationsPath = import.meta.env.BASE_URL + 'student/applications'
