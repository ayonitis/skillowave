export type RoleSkill = {
  name: string
  aliases?: string[]
  priority: 'Core' | 'Supporting'
  why: string
  activity: string
}

export type RoadmapActivity = {
  id: string
  title: string
  description: string
  hours: number
  skills: string[]
  projectId?: string
}

export type RoadmapStage = {
  id: string
  title: string
  description: string
  skills: string[]
  prerequisites: string[]
  completion: string
  evidence: string
  activities: RoadmapActivity[]
}

export type CareerRole = {
  id: string
  title: string
  description: string
  skills: RoleSkill[]
  stages: RoadmapStage[]
}

function stage(value: Omit<RoadmapStage, 'skills'>): RoadmapStage {
  return { ...value, skills: [...new Set(value.activities.flatMap(activity => activity.skills))] }
}

export const careerRoles: CareerRole[] = [
  {
    id: 'frontend',
    title: 'Frontend Developer',
    description: 'Build accessible, responsive interfaces and turn product requirements into interactions people can use.',
    skills: [
      { name: 'Semantic HTML', priority: 'Core', why: 'Meaningful structure helps browsers, assistive technology, and teammates understand the interface.', activity: 'Build a directions page with landmarks and descriptive headings.' },
      { name: 'CSS', priority: 'Core', why: 'Responsive layout helps people use the same interface on narrow phones and wide screens.', activity: 'Test the campus route screen at two viewport widths.' },
      { name: 'JavaScript', priority: 'Core', why: 'JavaScript powers interactions, form handling, and application state.', activity: 'Create and edit a task with a predictable state update.' },
      { name: 'Accessibility', priority: 'Core', why: 'People need to understand and use controls with a keyboard and assistive technology.', activity: 'Complete a task without a mouse and fix one barrier.' },
      { name: 'UI Design', priority: 'Supporting', why: 'Clear navigation and visual hierarchy make the next action easier to find.', activity: 'Sketch the task tracker’s main and empty states.' },
      { name: 'Technical Writing', priority: 'Supporting', why: 'A concise handoff helps others reproduce your work and understand decisions.', activity: 'Write a short README with setup and test steps.' },
    ],
    stages: [
      stage({
        id: 'frontend-foundations', title: 'Strengthen the Foundations', description: 'Start with a readable, responsive screen that works without scripts.',
        prerequisites: [], completion: 'Build a structured directions page and check it at two widths.',
        evidence: 'HTML source, narrow and wide screenshots, and a short layout note.',
        activities: [
          { id: 'frontend-landmarks', title: 'Structure a campus directions page', description: 'Label navigation, the main heading, and the directions content using semantic elements.', hours: 1, skills: ['Semantic HTML', 'Accessibility'] },
          { id: 'frontend-layout', title: 'Make one campus route screen responsive', description: 'Use one route from Campus Navigation Redesign to practice flexible layout and readable spacing.', hours: 2, skills: ['CSS', 'UI Design'], projectId: 'campus-navigation' },
        ],
      }),
      stage({
        id: 'frontend-interfaces', title: 'Build Interactive Interfaces', description: 'Practice small JavaScript interactions with clear feedback and state.',
        prerequisites: ['Strengthen the Foundations'], completion: 'Let a student add, edit, and complete a task using the keyboard.',
        evidence: 'A working task interaction and a short keyboard test checklist.',
        activities: [
          { id: 'frontend-task-state', title: 'Build task creation and completion', description: 'Use the Interactive Task Tracker to practice storing and updating a task without duplicating state.', hours: 2, skills: ['JavaScript'], projectId: 'task-tracker' },
          { id: 'frontend-keyboard', title: 'Test form focus and errors', description: 'Use the keyboard to navigate the task form, trigger an error, and correct it.', hours: 1, skills: ['Accessibility', 'Semantic HTML'], projectId: 'task-tracker' },
        ],
      }),
      stage({
        id: 'frontend-applications', title: 'Develop Real-World Applications', description: 'Make an existing small app useful when the list is full, empty, or filtered.',
        prerequisites: ['Build Interactive Interfaces'], completion: 'Verify filtering, a clear empty state, and narrow-screen behavior.',
        evidence: 'A test checklist and screenshots of filter and empty states.',
        activities: [
          { id: 'frontend-filter', title: 'Add filtering and an empty state', description: 'Extend the task tracker with incomplete and completed views and a useful zero-results message.', hours: 2, skills: ['JavaScript', 'UI Design'], projectId: 'task-tracker' },
          { id: 'frontend-layout-check', title: 'Check a narrow-screen workflow', description: 'At phone width, add and find a task; record and fix a layout issue if one is present.', hours: 1, skills: ['CSS', 'Accessibility'], projectId: 'task-tracker' },
        ],
      }),
      stage({
        id: 'frontend-evidence', title: 'Demonstrate Professional Readiness', description: 'Package a small interface with enough evidence for someone else to understand it.',
        prerequisites: ['Develop Real-World Applications'], completion: 'Prepare a runnable example, one interaction walkthrough, and reproducible test steps.',
        evidence: 'A project submission with source, screenshots, and an explanation of one tradeoff.',
        activities: [
          { id: 'frontend-readme', title: 'Document setup and test steps', description: 'Write a short README and check that another student could reproduce the workflow.', hours: 1, skills: ['Technical Writing'], projectId: 'task-tracker' },
          { id: 'frontend-submission', title: 'Prepare an accessible interaction walkthrough', description: 'Capture one keyboard interaction and explain how the interface communicates its result.', hours: 1, skills: ['Accessibility', 'Technical Writing'], projectId: 'task-tracker' },
        ],
      }),
    ],
  },
  {
    id: 'backend',
    title: 'Backend Developer',
    description: 'Model data, define service behavior, and verify that applications handle failures and invalid inputs predictably.',
    skills: [
      { name: 'SQL', priority: 'Core', why: 'Queries read and change relational records accurately.', activity: 'Write a query that lists a student’s enrolled courses.' },
      { name: 'Database Design', priority: 'Core', why: 'Keys and constraints protect the relationships an application relies on.', activity: 'Design enrollment keys and test a duplicate record.' },
      { name: 'API Design', priority: 'Core', why: 'A stable contract lets other parts of an application call a service reliably.', activity: 'Write example requests, responses, and errors for a mock enrollment service.' },
      { name: 'Testing', priority: 'Core', why: 'Tests expose inconsistent results and document the expected behavior.', activity: 'Cover capacity, duplicate enrollment, and unknown courses.' },
      { name: 'Technical Writing', priority: 'Supporting', why: 'Documentation explains service assumptions and testing steps.', activity: 'Document the schema and one intentional constraint.' },
    ],
    stages: [
      stage({
        id: 'backend-foundations', title: 'Model the Data', description: 'Turn the enrollment problem into a small relational schema.',
        prerequisites: [], completion: 'Identify primary and foreign keys and query related records.',
        evidence: 'An entity relationship diagram and representative SQL queries.',
        activities: [
          { id: 'backend-entities', title: 'Sketch students, courses, and enrollments', description: 'Define relationships and keys in the course-registration mini-project.', hours: 2, skills: ['Database Design'], projectId: 'course-registration' },
          { id: 'backend-query', title: 'Query sample enrollments', description: 'Join fictional data to list a student’s courses and compare results with expected rows.', hours: 1, skills: ['SQL'], projectId: 'course-registration' },
        ],
      }),
      stage({
        id: 'backend-contract', title: 'Define Service Behavior', description: 'Describe the service interface before writing a real endpoint.',
        prerequisites: ['Model the Data'], completion: 'Document a happy path and two understandable errors.',
        evidence: 'A local mock contract with example inputs and outputs.',
        activities: [
          { id: 'backend-request', title: 'Draft the enrollment contract', description: 'Write example request and response data for a local mock registration service.', hours: 1, skills: ['API Design'] },
          { id: 'backend-invalid', title: 'Define invalid-input responses', description: 'Describe what the service returns for an unknown course or a repeated enrollment.', hours: 1, skills: ['API Design', 'Testing'] },
        ],
      }),
      stage({
        id: 'backend-tests', title: 'Validate Data and Boundaries', description: 'Show how rules behave for ordinary and edge-case records.',
        prerequisites: ['Define Service Behavior'], completion: 'Run three cases and explain which database rules protect the data.',
        evidence: 'A small test table with expected and observed results.',
        activities: [
          { id: 'backend-constraint', title: 'Test enrollment uniqueness', description: 'Try a duplicate enrollment in the coursework schema and record the result.', hours: 1, skills: ['Database Design', 'Testing'], projectId: 'course-registration' },
          { id: 'backend-case', title: 'Check an unknown course scenario', description: 'Use a fictional course ID and explain how a foreign-key constraint protects consistency.', hours: 1, skills: ['SQL', 'Testing'], projectId: 'course-registration' },
        ],
      }),
      stage({
        id: 'backend-evidence', title: 'Document the Service Evidence', description: 'Package the schema and service examples as a reproducible exercise.',
        prerequisites: ['Validate Data and Boundaries'], completion: 'Explain how to load the sample data, test it, and read the contract.',
        evidence: 'A schema submission, SQL sample, and concise technical explanation.',
        activities: [
          { id: 'backend-docs', title: 'Write a reproducible schema walkthrough', description: 'Explain the setup sequence and one choice about relationship design.', hours: 1, skills: ['Database Design', 'Technical Writing'], projectId: 'course-registration' },
          { id: 'backend-review', title: 'Record service edge cases', description: 'Choose two mock responses and document why their behavior is useful to a caller.', hours: 1, skills: ['API Design', 'Technical Writing'] },
        ],
      }),
    ],
  },
  {
    id: 'full-stack',
    title: 'Full-Stack Developer',
    description: 'Connect a usable interface to a clear data model and reason about what happens across the application.',
    skills: [
      { name: 'JavaScript', priority: 'Core', why: 'Client-side logic links user actions to state and visible results.', activity: 'Build a form that updates a local list.' },
      { name: 'Database Design', priority: 'Core', why: 'Reliable data relationships keep the end-to-end workflow consistent.', activity: 'Map a registration request to students, courses, and enrollments.' },
      { name: 'API Design', priority: 'Core', why: 'A clear boundary lets client and service code change independently.', activity: 'Sketch a mock registration request and its error response.' },
      { name: 'Testing', priority: 'Supporting', why: 'End-to-end checks reveal problems that individual functions might miss.', activity: 'Trace success, validation, and missing-record cases.' },
      { name: 'Technical Writing', priority: 'Supporting', why: 'An explanation of the data flow makes your work easier to review and maintain.', activity: 'Draw and explain the request-to-result sequence.' },
    ],
    stages: [
      stage({
        id: 'full-stack-flow', title: 'Map One User Workflow', description: 'Choose one narrow task and write down its inputs and results.',
        prerequisites: [], completion: 'Describe task creation and test a blank entry.',
        evidence: 'A state diagram and one working local form.',
        activities: [
          { id: 'full-stack-form', title: 'Build a small task form', description: 'Use the task tracker to map input to a new task and render the updated list.', hours: 2, skills: ['JavaScript'], projectId: 'task-tracker' },
          { id: 'full-stack-check', title: 'Trace a blank submission', description: 'Describe what should happen when a user submits an empty task.', hours: 1, skills: ['Testing'], projectId: 'task-tracker' },
        ],
      }),
      stage({
        id: 'full-stack-model', title: 'Model the Application Data', description: 'Map a second example workflow to a simple relational design.',
        prerequisites: ['Map One User Workflow'], completion: 'Represent one enrollment and identify the rule for preventing repeats.',
        evidence: 'A relational diagram and a worked example.',
        activities: [
          { id: 'full-stack-enrollment', title: 'Model a course registration', description: 'Identify the fields and keys the registration form would send to a service.', hours: 2, skills: ['Database Design'], projectId: 'course-registration' },
          { id: 'full-stack-contract', title: 'Define a mock registration response', description: 'Write a success response and one invalid-request response, using JSON examples.', hours: 1, skills: ['API Design'] },
        ],
      }),
      stage({
        id: 'full-stack-boundary', title: 'Connect the Interface and Contract', description: 'Use local fixtures to connect one screen to an example service response.',
        prerequisites: ['Model the Application Data'], completion: 'Demonstrate both a successful action and a recoverable failure.',
        evidence: 'A local prototype and two end-to-end examples.',
        activities: [
          { id: 'full-stack-fixture', title: 'Render mock service responses', description: 'Feed one success fixture and one error fixture into a small local interface.', hours: 2, skills: ['JavaScript', 'API Design'] },
          { id: 'full-stack-failures', title: 'Check the recovery path', description: 'Verify that the user can recover from an invalid registration without losing form inputs.', hours: 1, skills: ['Testing'] },
        ],
      }),
      stage({
        id: 'full-stack-evidence', title: 'Explain the End-to-End Flow', description: 'Prepare evidence that connects the interface, data, and service design.',
        prerequisites: ['Connect the Interface and Contract'], completion: 'Explain the full workflow and show a repeatable failure case.',
        evidence: 'A flow diagram, a fixture example, and a short demo.',
        activities: [
          { id: 'full-stack-diagram', title: 'Draw the input-to-result sequence', description: 'Show how a request moves from an interface to a validation result in the local exercise.', hours: 1, skills: ['API Design', 'Technical Writing'] },
          { id: 'full-stack-package', title: 'Document two test paths', description: 'Write reproducible steps for one success and one failure, including the expected screen state.', hours: 1, skills: ['Testing', 'Technical Writing'] },
        ],
      }),
    ],
  },
  {
    id: 'ui-ux',
    title: 'UI/UX Designer',
    description: 'Use evidence about people’s needs to design, test, and explain clearer interactions.',
    skills: [
      { name: 'UX Thinking', priority: 'Core', why: 'Understanding a task and the friction around it helps you solve the right problem.', activity: 'Map what a first-time visitor needs to know to reach the library.' },
      { name: 'UI Design', priority: 'Core', why: 'Clear hierarchy and consistent controls make an interface easier to understand.', activity: 'Design the campus route screen at two widths.' },
      { name: 'Prototyping', priority: 'Core', why: 'A prototype makes an idea testable before making a costly implementation.', activity: 'Create and test a clickable campus navigation flow.' },
      { name: 'Accessibility', priority: 'Core', why: 'Accessible design makes directions and controls usable to more people.', activity: 'Check contrast, focus order, and readable route directions.' },
      { name: 'Technical Writing', priority: 'Supporting', why: 'Clear design notes connect decisions to needs, observations, and tradeoffs.', activity: 'Summarize one observed problem and the resulting design change.' },
    ],
    stages: [
      stage({
        id: 'ui-ux-problem', title: 'Understand the Design Problem', description: 'Separate what you know from what you need to test about a campus journey.',
        prerequisites: [], completion: 'Describe a user, a task, and an observable success criterion.',
        evidence: 'A one-page task brief and a sketch of the current journey.',
        activities: [
          { id: 'ui-ux-brief', title: 'Write a first-time visitor task', description: 'Use campus navigation to identify what information a visitor needs before starting.', hours: 1, skills: ['UX Thinking'], projectId: 'campus-navigation' },
          { id: 'ui-ux-flow', title: 'Sketch the route decision points', description: 'Show how a visitor chooses a destination and finds the relevant directions.', hours: 1, skills: ['UX Thinking', 'UI Design'], projectId: 'campus-navigation' },
        ],
      }),
      stage({
        id: 'ui-ux-wireframes', title: 'Design and Prototype One Flow', description: 'Make your route-selection idea concrete in a low-fidelity prototype.',
        prerequisites: ['Understand the Design Problem'], completion: 'Create a route flow with clear feedback and a responsive layout.',
        evidence: 'Wireframes, responsive screens, and a clickable route prototype.',
        activities: [
          { id: 'ui-ux-responsive', title: 'Sketch narrow and wide route screens', description: 'Show the same directions on two widths while retaining their reading order.', hours: 2, skills: ['UI Design'], projectId: 'campus-navigation' },
          { id: 'ui-ux-prototype', title: 'Connect the route selection and result', description: 'Prototype one route with a way to return and choose a different destination.', hours: 1, skills: ['Prototyping'], projectId: 'campus-navigation' },
        ],
      }),
      stage({
        id: 'ui-ux-test', title: 'Test and Refine the Interaction', description: 'Use a short task test to find confusing wording or controls.',
        prerequisites: ['Design and Prototype One Flow'], completion: 'Record one test observation and revise the corresponding design.',
        evidence: 'A test script, notes, and before-and-after views.',
        activities: [
          { id: 'ui-ux-observe', title: 'Run a walkthrough with one task', description: 'Ask someone to find the library without coaching, or record a structured self-test if no volunteer is available.', hours: 1, skills: ['UX Thinking', 'Prototyping'], projectId: 'campus-navigation' },
          { id: 'ui-ux-review', title: 'Check language, contrast, and focus', description: 'Review labels and contrast for the main controls and document one revision.', hours: 1, skills: ['Accessibility', 'UI Design'], projectId: 'campus-navigation' },
        ],
      }),
      stage({
        id: 'ui-ux-evidence', title: 'Prepare a Focused Case Study', description: 'Explain the initial problem, your design decision, and what changed after testing.',
        prerequisites: ['Test and Refine the Interaction'], completion: 'Prepare a readable case study with the final prototype and one design tradeoff.',
        evidence: 'A project submission with wireframes, prototype, and a design rationale.',
        activities: [
          { id: 'ui-ux-rationale', title: 'Write one evidence-backed design rationale', description: 'Tie one change to an observation and explain what you would test next.', hours: 1, skills: ['Technical Writing', 'UX Thinking'], projectId: 'campus-navigation' },
          { id: 'ui-ux-package', title: 'Prepare the prototype submission', description: 'Package the route flow, responsive screens, and the accessibility check for review.', hours: 1, skills: ['Prototyping', 'Accessibility'], projectId: 'campus-navigation' },
        ],
      }),
    ],
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    description: 'Translate a question into a measurable analysis, check the underlying data, and explain the result.',
    skills: [
      { name: 'SQL', priority: 'Core', why: 'SQL lets you build repeatable joins, filters, and summaries from raw records.', activity: 'Summarize fictional enrollments by course.' },
      { name: 'Data Modeling', priority: 'Core', why: 'Knowing what one row represents prevents duplicates and misleading results.', activity: 'Identify the grain of the enrollment table before counting rows.' },
      { name: 'Visualization', priority: 'Core', why: 'A clear chart helps readers see comparisons and patterns without guessing.', activity: 'Chart course counts with consistent scales and labels.' },
      { name: 'Data Quality', priority: 'Core', why: 'Missing and duplicate values affect whether an analysis can be trusted.', activity: 'Audit a sample dataset for duplicates and missing identifiers.' },
      { name: 'Technical Writing', priority: 'Supporting', why: 'The reader needs the question, the method, and the limits of a result.', activity: 'Write an analysis note with one careful caveat.' },
    ],
    stages: [
      stage({
        id: 'analyst-foundations', title: 'Define a Question and Dataset', description: 'Start with a small question about fictional course enrollment.',
        prerequisites: [], completion: 'State the question, the unit of analysis, and which records to include.',
        evidence: 'An analysis brief and a map of the relevant tables.',
        activities: [
          { id: 'analyst-grain', title: 'Describe one row of enrollment data', description: 'Use the course-registration schema to distinguish students, courses, and enrollment records.', hours: 1, skills: ['Data Modeling'], projectId: 'course-registration' },
          { id: 'analyst-question', title: 'Write a measurable enrollment question', description: 'Choose a fictional term and define what a registration count includes.', hours: 1, skills: ['Data Modeling', 'Technical Writing'] },
        ],
      }),
      stage({
        id: 'analyst-checks', title: 'Clean and Query the Data', description: 'Check that joins and counts describe the intended records.',
        prerequisites: ['Define a Question and Dataset'], completion: 'Produce a query and document how you checked the totals.',
        evidence: 'A reproducible SQL query and a small data-quality checklist.',
        activities: [
          { id: 'analyst-audit', title: 'Audit fictional enrollment records', description: 'Check for repeated enrollments and missing course identifiers in the sample data.', hours: 1, skills: ['Data Quality', 'SQL'], projectId: 'course-registration' },
          { id: 'analyst-counts', title: 'Calculate and check counts by course', description: 'Group enrollment records by course and verify the totals using a small known example.', hours: 2, skills: ['SQL', 'Data Quality'], projectId: 'course-registration' },
        ],
      }),
      stage({
        id: 'analyst-chart', title: 'Visualize One Useful Comparison', description: 'Turn the result into a clear chart that answers the original question.',
        prerequisites: ['Clean and Query the Data'], completion: 'Show the values and units clearly and explain a limitation.',
        evidence: 'A labeled chart with data values and interpretation notes.',
        activities: [
          { id: 'analyst-plot', title: 'Chart the enrollment counts', description: 'Use a table-to-chart exercise to compare course counts with a readable axis and labels.', hours: 1, skills: ['Visualization'] },
          { id: 'analyst-caveat', title: 'Check the story the chart tells', description: 'State what the chart supports and what sample data cannot establish.', hours: 1, skills: ['Visualization', 'Technical Writing'] },
        ],
      }),
      stage({
        id: 'analyst-evidence', title: 'Present a Reproducible Finding', description: 'Package one modest finding with a reader-friendly explanation.',
        prerequisites: ['Visualize One Useful Comparison'], completion: 'Give a reader a way to reproduce the result and see your assumptions.',
        evidence: 'An analysis note with a chart, query, and data-quality caveat.',
        activities: [
          { id: 'analyst-writeup', title: 'Write a short analysis note', description: 'Summarize the question, method, finding, and one limitation in plain language.', hours: 1, skills: ['Technical Writing', 'Data Quality'] },
          { id: 'analyst-reproduce', title: 'Re-run the query from saved sample data', description: 'Confirm someone with the same sample records can reproduce the chart values.', hours: 1, skills: ['SQL', 'Data Modeling'], projectId: 'course-registration' },
        ],
      }),
    ],
  },
  {
    id: 'software-engineer',
    title: 'Software Engineer',
    description: 'Break problems into manageable components, implement clear solutions, and test important behavior.',
    skills: [
      { name: 'Algorithms', priority: 'Core', why: 'Choosing suitable operations makes behavior easier to predict and explain.', activity: 'Trace push, pop, and peek using a short stack sequence.' },
      { name: 'JavaScript', priority: 'Core', why: 'Readable functions and state updates make the implementation easy to inspect and change.', activity: 'Implement pure stack operations before wiring the controls.' },
      { name: 'Problem Solving', priority: 'Core', why: 'Breaking down rules and edge cases makes a vague problem actionable.', activity: 'Identify what happens when a stack is empty.' },
      { name: 'Testing', priority: 'Core', why: 'Small reproducible tests make edge-case behavior visible.', activity: 'Compare expected and actual states for three operations.' },
      { name: 'Technical Writing', priority: 'Supporting', why: 'Good documentation explains both the solution and the reasoning behind it.', activity: 'Document the data-structure choices and test cases.' },
    ],
    stages: [
      stage({
        id: 'software-foundations', title: 'Trace the Problem Before Coding', description: 'Work through small examples to separate rules from implementation details.',
        prerequisites: [], completion: 'Explain stack and queue operations with worked examples.',
        evidence: 'Paper traces and a list of expected edge cases.',
        activities: [
          { id: 'software-trace', title: 'Trace stack and queue examples', description: 'Use the visualizer brief to predict state after a short operation sequence.', hours: 1, skills: ['Algorithms'], projectId: 'data-structures-visualizer' },
          { id: 'software-boundaries', title: 'Write the empty-state behavior', description: 'Specify the outcome of an operation against an empty stack or queue.', hours: 1, skills: ['Problem Solving', 'Testing'], projectId: 'data-structures-visualizer' },
        ],
      }),
      stage({
        id: 'software-logic', title: 'Implement a Small Reliable Core', description: 'Write clear functions and test their output before wiring them to a screen.',
        prerequisites: ['Trace the Problem Before Coding'], completion: 'Build and check the operations using normal and empty inputs.',
        evidence: 'Readable source and a minimal set of deterministic tests.',
        activities: [
          { id: 'software-ops', title: 'Implement stack operations', description: 'Keep push, pop, and peek separate from the visualizer’s display logic.', hours: 2, skills: ['JavaScript', 'Algorithms'], projectId: 'data-structures-visualizer' },
          { id: 'software-edge-test', title: 'Test empty and repeated operations', description: 'Compare expected and observed state after a short sequence.', hours: 1, skills: ['Testing', 'Problem Solving'], projectId: 'data-structures-visualizer' },
        ],
      }),
      stage({
        id: 'software-interface', title: 'Connect the Core to an Interface', description: 'Expose the functions through a clear small visualizer.',
        prerequisites: ['Implement a Small Reliable Core'], completion: 'Run an operation and show a useful result or explanation.',
        evidence: 'A working visualizer and a test of how it represents empty state.',
        activities: [
          { id: 'software-wire', title: 'Connect one operation to a control', description: 'Render the next state when a student pushes or pops an item.', hours: 2, skills: ['JavaScript', 'Problem Solving'], projectId: 'data-structures-visualizer' },
          { id: 'software-interface-test', title: 'Check visible state against expected state', description: 'Verify that the interface shows the same result as the core functions.', hours: 1, skills: ['Testing'], projectId: 'data-structures-visualizer' },
        ],
      }),
      stage({
        id: 'software-evidence', title: 'Explain and Package the Implementation', description: 'Show what the tool demonstrates, how to use it, and why it was built this way.',
        prerequisites: ['Connect the Core to an Interface'], completion: 'Prepare a runnable example and document its algorithms and limitations.',
        evidence: 'A project submission with example operations, tests, and implementation notes.',
        activities: [
          { id: 'software-docs', title: 'Document the core operations', description: 'Explain one implementation choice and how the tests check it.', hours: 1, skills: ['Algorithms', 'Technical Writing'], projectId: 'data-structures-visualizer' },
          { id: 'software-review', title: 'Prepare a reproducible example', description: 'Record a short operation sequence with expected results and confirm it still works.', hours: 1, skills: ['Testing', 'Technical Writing'], projectId: 'data-structures-visualizer' },
        ],
      }),
    ],
  },
]
