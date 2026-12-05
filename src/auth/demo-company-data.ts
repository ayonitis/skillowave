import type { CompanyAccount } from './auth-store'
import type { CompanyProfile } from '../company/company-profile'
import type { DiscoveryPreferences, DiscoveryProfile, Invitation } from '../discovery/discovery-store'
import type { Job } from '../recruitment/jobs'
import type { RecruiterApplicationStatus, SubmittedApplication } from '../recruitment/recruitment-state'

export const demoCompanyId = 'xyz-company-demo'

export const demoCompany: CompanyAccount = {
  id: demoCompanyId,
  role: 'company',
  companyName: 'XYZ Company',
  username: 'xyz-demo',
  email: 'recruiting@example.com',
}

export const demoCompanyProfile: CompanyProfile = {
  id: demoCompanyId,
  companyName: demoCompany.companyName,
  logo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAIAAAADnC86AAAAjklEQVR4nO3WwQ2AMAwDwK7BJrw6CYMyEmPw4IeA2AZkkCz12fokSNK2oY+W1QIHDhz4JXiZp23hieARFAZtfD8Bl1nU5vofg3GUihZXGcqqRFVfRAsq106HgKbSfbxjZFUZII+o4uS6r/4K9nxqT3F52skzQDwj03NJ2K5F/0MAUakjX33sBQ4cOHA/hVcgoXjtNk2/KQAAAABJRU5ErkJggg==',
  industry: 'Education technology',
  companySize: '11–50',
  location: 'Dhaka, Bangladesh',
  about: 'A fictional Dhaka-based product studio that builds accessible learning and campus tools. This sample organization demonstrates how a small recruiting team might review student projects and early-career applications.',
  website: 'https://example.com/xyz-company',
  linkedin: '',
  socialLinks: [],
  recruiterName: 'Nadia Farin',
  recruiterPosition: 'Early Careers Recruiter',
  recruiterEmail: demoCompany.email,
  recruiterPhone: '',
  contactSource: 'Fictional team introduction used for the recruiter demonstration',
  recruiterSocial: 'https://example.com/xyz-company/recruiter',
  verification: 'Unverified',
}

const prospectDetails = [
  {
    accountId: 'xyz-demo-student-frontend',
    id: '7d000000-0000-4000-8000-000000000001',
    name: 'Samira Islam',
    education: 'Computer Science · Fictional student profile',
    career: 'Frontend development',
    overview: 'Practices building accessible interfaces and documenting trade-offs from usability reviews.',
    skills: ['React', 'Accessibility'],
    projectTitle: 'Campus Route Explorer',
    projectDescription: 'Built an interactive campus route prototype with keyboard navigation and tested the destination switcher.',
  },
  {
    accountId: 'xyz-demo-student-data',
    id: '7d000000-0000-4000-8000-000000000002',
    name: 'Rafi Chowdhury',
    education: 'Statistics · Fictional student profile',
    career: 'Product analytics',
    overview: 'Enjoys cleaning messy datasets and explaining findings with clear definitions and caveats.',
    skills: ['SQL', 'Data visualization'],
    projectTitle: 'Learning Activity Dashboard',
    projectDescription: 'Cleaned fictional participation data and built a dashboard comparing weekly activity by cohort.',
  },
  {
    accountId: 'xyz-demo-student-design',
    id: '7d000000-0000-4000-8000-000000000003',
    name: 'Nusrat Kabir',
    education: 'Interaction Design · Fictional student profile',
    career: 'Product design',
    overview: 'Interested in understanding how students discover and evaluate learning resources.',
    skills: ['Prototyping', 'Usability testing'],
    projectTitle: 'Study Resource Finder',
    projectDescription: 'Designed a searchable resource catalog, tested a low-fidelity prototype, and documented revisions.',
  },
] as const

export const demoProspectAccountIds: readonly string[] = prospectDetails.map(prospect => prospect.accountId)

function buildProspects() {
  return prospectDetails.map(prospect => {
    const projectId = prospect.accountId + '-project'
    const skills: DiscoveryProfile['skills'] = prospect.skills.map((name, index) => ({
      id: prospect.accountId + '-skill-' + index,
      name,
      kind: 'Demonstrated',
      evidence: [prospect.projectTitle],
    }))
    const profile: DiscoveryProfile = {
      id: prospect.id,
      name: prospect.name,
      education: prospect.education,
      career: prospect.career,
      overview: prospect.overview,
      skills,
      projects: [{
        id: projectId,
        title: prospect.projectTitle,
        description: prospect.projectDescription,
        skills: [...prospect.skills],
        links: [],
        sample: true,
      }],
      achievements: [],
    }
    const preferences: DiscoveryPreferences = {
      enabled: true,
      name: true,
      education: true,
      career: true,
      overview: true,
      skillIds: skills.map(skill => skill.id),
      projectIds: [projectId],
      achievementIds: [],
      feedback: false,
      links: false,
    }
    return { accountId: prospect.accountId, id: prospect.id, preferences, profile }
  })
}

export function createDemoRecruitmentFixtures(now = new Date()) {
  const at = (days: number) => new Date(now.getTime() + days * 86_400_000).toISOString()
  const day = (days: number) => at(days).slice(0, 10)
  const prospects = buildProspects()
  const base = {
    companyId: demoCompanyId,
    field: 'Education technology',
    location: 'Dhaka, Bangladesh',
    experienceLevel: 'Internship',
    employmentType: 'Internship',
    workplace: 'Hybrid',
    source: 'company',
    lifecycle: 'published',
    status: 'open',
    createdAt: at(-21),
    updatedAt: at(-21),
    postedDate: day(-21),
    deadline: day(45),
    education: '',
    experience: '',
    preferredSkills: [],
    instructions: 'This is a fictional demo vacancy. For the exercise, share one relevant project and explain your role.',
    screeningQuestions: [],
  } satisfies Partial<Job>
  const jobs: Job[] = [
    {
      ...base,
      id: 'xyz-demo-frontend-intern',
      title: 'Frontend Engineering Intern',
      description: 'Prototype accessible navigation and resource discovery features for a fictional learning portal.',
      responsibilities: ['Build React components from annotated wireframes.', 'Check keyboard behavior and document findings.'],
      requirements: ['Share an example of an interface you built or improved.'],
      requiredSkills: ['React', 'Accessibility'],
    },
    {
      ...base,
      id: 'xyz-demo-analytics-intern',
      title: 'Product Analytics Intern',
      description: 'Explore fictional learning metrics and help turn them into understandable team reports.',
      responsibilities: ['Validate participation events with SQL.', 'Build and present a weekly learning activity summary.'],
      requirements: ['Share a data project and explain one limitation.'],
      requiredSkills: ['SQL', 'Data visualization'],
      workplace: 'Remote',
      deadline: day(60),
    },
    {
      ...base,
      id: 'xyz-demo-design-intern',
      title: 'Product Design Intern',
      description: 'Prototype a search and filtering experience for a fictional campus resource directory.',
      responsibilities: ['Create interactive wireframes.', 'Plan a usability test and document revisions.'],
      requirements: ['Share a design project and describe how feedback shaped it.'],
      requiredSkills: ['Prototyping', 'Usability testing'],
      workplace: 'On-site',
      lifecycle: 'closed',
      status: 'closed',
      deadline: day(-2),
      updatedAt: at(-2),
    },
  ]

  const applicationDetails: {
    id: string; prospect: number; vacancy: number; status: RecruiterApplicationStatus; motivation: string
  }[] = [
    { id: 'SW-XYZ-001', prospect: 0, vacancy: 0, status: 'Shortlisted', motivation: 'I would like to build learning tools that are usable entirely by keyboard.' },
    { id: 'SW-XYZ-002', prospect: 1, vacancy: 1, status: 'Reviewing', motivation: 'I would like to turn learning activity data into clear, actionable reports.' },
    { id: 'SW-XYZ-003', prospect: 2, vacancy: 2, status: 'Rejected', motivation: 'The campus resource directory is a good opportunity to build on my prototype and research.' },
    { id: 'SW-XYZ-004', prospect: 2, vacancy: 0, status: 'Submitted', motivation: 'I want to collaborate with engineers and bring usability findings into implementation.' },
  ]
  const applications: SubmittedApplication[] = applicationDetails.map(({ id, prospect, vacancy, status, motivation }) => {
    const student = prospectDetails[prospect]
    const job = jobs[vacancy]
    const submittedAt = at(-10)
    const updatedAt = status === 'Submitted' ? submittedAt : at(-4)
    const materials = [{
      id: student.accountId + '-project',
      label: 'Shared project evidence',
      details: [
        { label: 'Project', value: student.projectTitle },
        { label: 'Summary', value: student.projectDescription },
        { label: 'Skills', value: student.skills.join(', ') },
      ],
    }]
    return {
      reference: id,
      jobId: job.id,
      jobTitle: job.title,
      companyId: demoCompanyId,
      companyName: demoCompany.companyName,
      studentId: student.accountId,
      name: student.name,
      submittedAt,
      updatedAt,
      status,
      history: [{ status: 'Submitted', at: submittedAt }, ...(status === 'Submitted' ? [] : [{ status, at: updatedAt }])],
      answers: [],
      materials,
      motivation,
      selectedMaterialIds: materials.map(material => material.id),
    }
  })
  const invitationDetails = [
    { id: 'SWI-XYZ-001', prospect: 0, vacancy: 1, status: 'Pending', message: 'Your work on the campus route explorer stood out. If you would like to explore analytics, consider applying for this sample role.' },
    { id: 'SWI-XYZ-002', prospect: 1, vacancy: 0, status: 'Declined', message: 'Your dashboard demonstrates an interest in clear user interfaces. We would welcome an application if you want to explore frontend development.' },
  ] as const
  const invitations: (Invitation & { deadline: string })[] = invitationDetails.map(({ id, prospect, vacancy, status, message }) => ({
    id,
    studentId: prospectDetails[prospect].id,
    companyId: demoCompanyId,
    jobId: jobs[vacancy].id,
    jobTitle: jobs[vacancy].title,
    createdAt: at(-3),
    deadline: jobs[vacancy].deadline,
    status,
    message,
  }))

  return { jobs, applications, prospects, invitations }
}
