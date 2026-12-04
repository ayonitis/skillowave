import { activeAccount, registeredCompanyName, type CompanyAccount } from '../auth/auth-store'

export const companyLogoTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] as const
export const companyLogoMaxBytes = 256 * 1024
export const companySocialLinkLimit = 5
export const companyProfileLimits = {
  companyName: 120,
  industry: 120,
  companySize: 60,
  location: 120,
  about: 2000,
  website: 500,
  linkedin: 500,
  socialLink: 500,
  recruiterName: 120,
  recruiterPosition: 120,
  recruiterEmail: 254,
  recruiterPhone: 60,
  contactSource: 240,
  recruiterSocial: 500,
} as const

export type CompanyVerificationStatus = 'Unverified' | 'Verification pending' | 'Verified'

export type CompanyProfile = {
  id: string
  companyName: string
  logo: string
  industry: string
  companySize: string
  location: string
  about: string
  website: string
  linkedin: string
  socialLinks: string[]
  recruiterName: string
  recruiterPosition: string
  recruiterEmail: string
  recruiterPhone: string
  contactSource: string
  recruiterSocial: string
  verification: CompanyVerificationStatus
}

type ProfileField = Exclude<keyof typeof companyProfileLimits, 'socialLink'>

const fieldLabels: Record<ProfileField, string> = {
  companyName: 'Company name',
  industry: 'Industry',
  companySize: 'Company size',
  location: 'Location',
  about: 'About the company',
  website: 'Company website',
  linkedin: 'Official company LinkedIn',
  recruiterName: "Recruiter's full name",
  recruiterPosition: "Recruiter's position",
  recruiterEmail: 'Official contact email',
  recruiterPhone: 'Contact phone',
  contactSource: "Recruiter's source of contact",
  recruiterSocial: "Recruiter's social media profile",
}

const profileFields = Object.keys(fieldLabels) as ProfileField[]
const verificationFields = ['website', 'linkedin', 'recruiterName', 'contactSource', 'recruiterSocial'] as const
const completionFields = ['companyName', 'logo', 'industry', 'companySize', 'location', 'about', 'website', 'linkedin', 'recruiterName', 'recruiterPosition', 'recruiterEmail', 'contactSource', 'recruiterSocial'] as const

export function companyProfileKey(id: string) {
  return 'skillowave.company.' + id + ':profile.v1'
}

export function companyVerificationRequestKey(id: string) {
  return 'skillowave.company.' + id + ':verification-request.v1'
}

function requireCompany(expected: CompanyAccount) {
  const account = activeAccount()
  if (account?.role !== 'company' || account.id !== expected.id) {
    throw new Error('Sign in to this company account to access its profile.')
  }
  return account
}

function logoIsValid(logo: string) {
  if (logo.length > Math.ceil(companyLogoMaxBytes / 3) * 4 + 32) return false
  const parts = /^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/]+={0,2})$/.exec(logo)
  if (!parts) return false
  const content = parts[2]
  const padding = content.endsWith('==') ? 2 : content.endsWith('=') ? 1 : 0
  return content.length % 4 === 0 && content.length * 3 / 4 - padding <= companyLogoMaxBytes
}

function webAddress(value: string) {
  try {
    const url = new URL(value)
    if (['http:', 'https:'].includes(url.protocol) && !url.username && !url.password
      && /^https?:\/\/[^\s]+$/i.test(value)) return url
  } catch {
    // Form fields can be empty or contain an address the browser cannot parse.
  }
}

function validLinkedIn(value: string) {
  const url = webAddress(value)
  if (!url || url.port) return false
  const host = url.hostname.toLowerCase()
  return (host === 'linkedin.com' || host.endsWith('.linkedin.com'))
    && /^\/company\/[^/]+(?:\/|$)/i.test(url.pathname)
}

function validField(field: ProfileField, value: string) {
  if (!value.trim() || value.length > companyProfileLimits[field]) return false
  if (field === 'website' || field === 'recruiterSocial') return !!webAddress(value)
  if (field === 'linkedin') return validLinkedIn(value)
  if (field === 'recruiterEmail') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  if (field === 'recruiterPhone') return /^[+\d().\s-]+$/.test(value) && /\d/.test(value)
  return true
}

function validSocialLink(value: string) {
  return value.length <= companyProfileLimits.socialLink && !!webAddress(value)
}

function cleanText(value: unknown, fallback = '') {
  return typeof value === 'string' ? value.trim() : fallback.trim()
}

function validOrEmpty(field: ProfileField, value: unknown, fallback = '') {
  const text = cleanText(value, fallback)
  return validField(field, text) ? text : ''
}

function socialLinksFrom(value: unknown) {
  return Array.isArray(value)
    ? [...new Set(value.map(item => cleanText(item)).filter(validSocialLink))].slice(0, companySocialLinkLimit)
    : []
}

function recordFrom(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function readProfileRecord(id: string) {
  try {
    const stored = recordFrom(JSON.parse(localStorage.getItem(companyProfileKey(id)) ?? '{}'))
    return stored.id === undefined || stored.id === id ? stored : {}
  } catch {
    return {}
  }
}

function loadVerification(id: string): CompanyVerificationStatus {
  try {
    const date = localStorage.getItem(companyVerificationRequestKey(id))
    if (date && Number.isFinite(Date.parse(date)) && new Date(date).toISOString() === date) return 'Verification pending'
  } catch {
    // The account still opens when browser storage is unavailable.
  }
  return 'Unverified'
}

export function loadCompanyProfile(expected: CompanyAccount): CompanyProfile {
  const account = requireCompany(expected)
  const stored = readProfileRecord(account.id)
  const logo = cleanText(stored.logo)
  return {
    id: account.id,
    companyName: validOrEmpty('companyName', stored.companyName) || account.companyName,
    logo: logoIsValid(logo) ? logo : '',
    industry: validOrEmpty('industry', stored.industry, account.industry),
    companySize: validOrEmpty('companySize', stored.companySize),
    location: validOrEmpty('location', stored.location),
    about: validOrEmpty('about', stored.about),
    website: validOrEmpty('website', stored.website, account.website),
    linkedin: validOrEmpty('linkedin', stored.linkedin),
    socialLinks: socialLinksFrom(stored.socialLinks),
    recruiterName: validOrEmpty('recruiterName', stored.recruiterName, account.contactName),
    recruiterPosition: validOrEmpty('recruiterPosition', stored.recruiterPosition),
    recruiterEmail: validOrEmpty('recruiterEmail', stored.recruiterEmail, account.email),
    recruiterPhone: validOrEmpty('recruiterPhone', stored.recruiterPhone),
    contactSource: validOrEmpty('contactSource', stored.contactSource),
    recruiterSocial: validOrEmpty('recruiterSocial', stored.recruiterSocial),
    verification: loadVerification(account.id),
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    throw new Error('This browser could not save your company profile. Check available storage and try again.')
  }
}

export function saveCompanyProfile(expected: CompanyAccount, input: CompanyProfile): CompanyProfile {
  const account = requireCompany(expected)
  if (input.id !== account.id) throw new Error('This profile belongs to a different company account.')
  const fields = Object.fromEntries(profileFields.map(field => {
    const value = input[field].trim()
    if (value && !validField(field, value)) {
      if (field === 'linkedin') throw new Error('Enter an official LinkedIn company URL, such as https://www.linkedin.com/company/example.')
      throw new Error('Check the value entered for ' + fieldLabels[field] + '.')
    }
    return [field, value]
  })) as Record<ProfileField, string>
  if (!fields.companyName) throw new Error('Enter a company name.')
  if (input.logo && !logoIsValid(input.logo)) throw new Error('Choose a PNG, JPEG, WebP, or GIF logo up to 256 KB.')
  const links = input.socialLinks.map(link => link.trim()).filter(Boolean)
  if (links.length > companySocialLinkLimit || !links.every(validSocialLink)) {
    throw new Error('Enter up to five valid HTTP or HTTPS social media links.')
  }
  const stored = { id: account.id, ...fields, logo: input.logo, socialLinks: [...new Set(links)] }
  write(companyProfileKey(account.id), JSON.stringify(stored))
  return { ...stored, verification: loadVerification(account.id) }
}

export function companyVerificationRequirements(profile: CompanyProfile) {
  return verificationFields.map(field => ({ label: fieldLabels[field], complete: validField(field, profile[field].trim()) }))
}

export function requestCompanyVerification(account: CompanyAccount) {
  const profile = loadCompanyProfile(account)
  if (profile.verification !== 'Unverified') return profile
  if (!companyVerificationRequirements(profile).every(requirement => requirement.complete)) {
    throw new Error('Save all five verification requirements before requesting review.')
  }
  write(companyVerificationRequestKey(profile.id), new Date().toISOString())
  return { ...profile, verification: 'Verification pending' } satisfies CompanyProfile
}

export function companyProfileCompletion(profile: CompanyProfile) {
  const complete = completionFields.filter(field =>
    field === 'logo' ? logoIsValid(profile.logo) : validField(field, profile[field].trim()),
  ).length
  return { complete, total: completionFields.length }
}

export function publicCompanyProfile(profile: CompanyProfile) {
  return {
    id: profile.id,
    companyName: profile.companyName.trim(),
    logo: logoIsValid(profile.logo) ? profile.logo : '',
    industry: profile.industry.trim(),
    companySize: profile.companySize.trim(),
    location: profile.location.trim(),
    about: profile.about.trim(),
    website: validOrEmpty('website', profile.website),
    linkedin: validOrEmpty('linkedin', profile.linkedin),
    socialLinks: socialLinksFrom(profile.socialLinks),
    verification: profile.verification,
  }
}

export function publicCompanyById(id: string) {
  const name = registeredCompanyName(id)
  if (!name) return
  const stored = readProfileRecord(id)
  const logo = cleanText(stored.logo)
  return {
    id,
    companyName: validOrEmpty('companyName', stored.companyName) || name,
    logo: logoIsValid(logo) ? logo : '',
    industry: validOrEmpty('industry', stored.industry),
    companySize: validOrEmpty('companySize', stored.companySize),
    location: validOrEmpty('location', stored.location),
    about: validOrEmpty('about', stored.about),
    website: validOrEmpty('website', stored.website),
    linkedin: validOrEmpty('linkedin', stored.linkedin),
    socialLinks: socialLinksFrom(stored.socialLinks),
    verification: loadVerification(id),
  }
}
