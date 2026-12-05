import { companyProfileKey } from '../company/company-profile'
import { discoveryStoragePrefix, invitationsStorageKey } from '../discovery/discovery-store'
import { companyJobsLock, companyJobsStorageKey } from '../recruitment/company-jobs'
import { sharedApplicationsKey } from '../recruitment/recruitment-state'
import { activeAccount, startDemoCompany } from './auth-store'
import { createDemoRecruitmentFixtures, demoCompanyId, demoCompanyProfile } from './demo-company-data'

const initializedKey = 'skillowave.xyz-company-demo.v1'

function seedRecords<T>(key: string, fixtures: T[], identity: string) {
  const current: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
  if (!Array.isArray(current)) throw new Error('Existing recruiter data could not be read. Try the demo in a fresh browser profile.')
  const ids = new Set(current.map((item: unknown) => item && typeof item === 'object'
    ? (item as Record<string, unknown>)[identity] : undefined))
  const additions = fixtures.filter(item => !ids.has((item as Record<string, unknown>)[identity]))
  if (additions.length) localStorage.setItem(key, JSON.stringify([...current, ...additions]))
}

function seedRecord(key: string, value: unknown) {
  if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(value))
}

export function enterDemoCompany() {
  function enter() {
    const current = activeAccount()
    if (current && current.id !== demoCompanyId) throw new Error('Sign out of your current account before starting the company demo.')
    if (localStorage.getItem(initializedKey) !== 'true') {
      const { jobs, applications, prospects, invitations } = createDemoRecruitmentFixtures()
      seedRecord(companyProfileKey(demoCompanyId), demoCompanyProfile)
      seedRecords(companyJobsStorageKey, jobs, 'id')
      seedRecords(sharedApplicationsKey, applications, 'reference')
      for (const { accountId, ...prospect } of prospects) seedRecord(discoveryStoragePrefix + accountId, prospect)
      seedRecords(invitationsStorageKey, invitations, 'id')
      localStorage.setItem(initializedKey, 'true')
    }
    return startDemoCompany()
  }
  return navigator.locks ? navigator.locks.request(companyJobsLock, enter) : Promise.resolve().then(enter)
}
