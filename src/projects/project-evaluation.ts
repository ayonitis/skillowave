export function sampleReviewerNote(projectId: string) {
  return projectId === 'campus-navigation'
    ? 'Your navigation flow is easy to understand, and the layout demonstrates good attention to usability. Consider improving mobile navigation and explaining how your design decisions address the original problem.'
    : 'The example covers the main workflow. A short explanation of the decisions behind it would make the work easier for another student to understand and reproduce.'
}
