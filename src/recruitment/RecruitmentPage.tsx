import { useEffect, useState, type ComponentProps } from 'react'
import { demoStudentId, studentKey, type StudentAccount } from '../auth/auth-store'
import type { Passport, PassportSkill } from '../passport/passport-data'
import { ApplicationFlow } from './ApplicationFlow'
import { Applications } from './Applications'
import { JobBoard } from './JobBoard'
import { JobDetails } from './JobDetails'
import { loadJobCatalog } from './job-catalog'
import { companyJobsStorageKey } from './company-jobs'
import { applicationsPath, jobsPath } from './jobs'
import { hasSubmitted, loadSavedJobs, recruitmentStorageKey, sharedApplicationsKey, toggleSavedJob } from './recruitment-state'

export function recruitmentPathFromLocation(path: string) {
  const clean = path.replace(/\/$/, '')
  if (clean === applicationsPath) return { page: 'applications' as const }
  if (clean.startsWith(applicationsPath + '/')) {
    const id = clean.slice(applicationsPath.length + 1)
    return { page: 'applications' as const, id }
  }
  if (clean === jobsPath) return { page: 'board' as const }
  if (clean === jobsPath + '/saved') return { page: 'saved' as const }
  if (!clean.startsWith(jobsPath + '/')) return
  const parts = clean.slice(jobsPath.length + 1).split('/')
  const [id, action] = parts
  if (id && (parts.length === 1 || (parts.length === 2 && action === 'apply'))) {
    return { page: action === 'apply' ? 'apply' as const : 'detail' as const, id }
  }
  return { page: 'missing' as const }
}

function normalizedSkill(name: string) {
  return name.trim().toLowerCase()
}

export function RecruitmentPage({ path, account, skills, passport }: {
  path: string
  account: StudentAccount
  skills: PassportSkill[]
  passport: Passport
}) {
  const [savedIds, setSavedIds] = useState(loadSavedJobs)
  const [{ jobs, companies }, setCatalog] = useState(loadJobCatalog)
  const [saveError, setSaveError] = useState('')
  const route = recruitmentPathFromLocation(path)

  useEffect(() => {
    function restoreBookmarks(event: PageTransitionEvent) {
      if (event.persisted) {
        setSavedIds(loadSavedJobs())
        setCatalog(loadJobCatalog())
      }
    }

    function syncBookmarks(event: StorageEvent) {
      if (event.storageArea !== localStorage) return
      if (event.key === studentKey(recruitmentStorageKey) || event.key === null) setSavedIds(loadSavedJobs())
      if (event.key === null || event.key === companyJobsStorageKey || event.key === sharedApplicationsKey || event.key.startsWith('skillowave.company.')) {
        setCatalog(loadJobCatalog())
      }
    }

    window.addEventListener('pageshow', restoreBookmarks)
    window.addEventListener('storage', syncBookmarks)
    return () => {
      window.removeEventListener('pageshow', restoreBookmarks)
      window.removeEventListener('storage', syncBookmarks)
    }
  }, [])

  async function save(id: string) {
    try {
      setSavedIds(await toggleSavedJob(id, account.id))
      setSaveError('')
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'The bookmark could not be saved.')
    }
  }
  const bookmarkError = saveError && <p className="workspace-placeholder" role="alert">{saveError}</p>

  if (route?.page === 'applications') return <Applications jobs={jobs} companies={companies} applicationId={route.id || undefined} />
  if (route?.page === 'board' || route?.page === 'saved') {
    return <>{bookmarkError}<JobBoard jobs={jobs} companies={companies} savedIds={savedIds} onToggleSave={save} savedOnly={route.page === 'saved'} /></>
  }
  if (route?.page === 'detail' || route?.page === 'apply') {
    const job = jobs.find(item => item.id === route.id)
    if (job && route.page === 'apply') return <ApplicationFlow job={job} company={companies[job.companyId]} account={account} />
    if (job) {
      const evidence = Object.fromEntries<ComponentProps<typeof JobDetails>['evidence'][string]>(job.requiredSkills.map(requirement => {
        const skill = skills.find(item => normalizedSkill(item.name) === normalizedSkill(requirement))
        const recorded = passport.skills.find(item => normalizedSkill(item.name) === normalizedSkill(requirement))
        const hasSupportingWork = skill?.evidence.some(entry => entry.progress.submissions.some(submission =>
          account.id === demoStudentId || !submission.id.startsWith('sample-'),
        ))
        const confirmed = recorded?.status === 'Demonstrated' && hasSupportingWork
        const developing = recorded?.status === 'Developing' || hasSupportingWork || (account.id === demoStudentId && skill?.status === 'Developing')
        return [requirement, confirmed ? 'Demonstrated' : developing ? 'Developing' : 'Not yet evidenced']
      }))
      return <>{bookmarkError}<JobDetails job={job} company={companies[job.companyId]} saved={savedIds.includes(job.id)} onToggleSave={() => save(job.id)} applied={hasSubmitted(job.id)} evidence={evidence} /></>
    }
  }
  return (
    <section className="workspace-placeholder">
      <h1>Vacancy unavailable</h1>
      <p>This job link may be out of date. Browse the board for other demo vacancies.</p>
      <a className="button button-secondary compact" href={jobsPath}>Back to job board</a>
    </section>
  )
}
