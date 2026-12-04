import { publicCompanyById } from '../company/company-profile'
import { loadPublishedCompanyJobs } from './company-jobs'
import { companies, jobs, type JobCompany } from './jobs'

export function jobCompany(id: string): JobCompany | undefined {
  if (Object.hasOwn(companies, id)) return companies[id]
  const profile = publicCompanyById(id)
  if (!profile) return
  return {
    ...profile,
    name: profile.companyName,
    initials: profile.companyName.split(/\s+/).slice(0, 2).map(word => [...word][0]).join('').toUpperCase(),
    summary: profile.about,
  }
}

export function loadJobCatalog() {
  const vacancies = [...loadPublishedCompanyJobs(), ...jobs]
  const directory: Record<string, JobCompany> = {}
  for (const id of new Set(vacancies.map(job => job.companyId))) {
    const company = jobCompany(id)
    if (company) directory[id] = company
  }
  return { jobs: vacancies.filter(job => Object.hasOwn(directory, job.companyId)), companies: directory }
}
