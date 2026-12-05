import { demoCompany, demoCompanyId, demoProspectAccountIds } from './demo-company-data'

type Credentials = { salt: string; digest: string }
type AccountBase = { id: string; email: string }
export type StudentAccount = AccountBase & { role: 'student'; name: string }
export type CompanyAccount = AccountBase & { role: 'company'; companyName: string; username: string; contactName?: string; industry?: string; website?: string }
export type Account = StudentAccount | CompanyAccount
export type StudentRegistration = { name: string; email: string; password: string }
export type CompanyRegistration = { companyName: string; username: string; email: string; password: string }
type RecordWithCredentials = Account & Credentials

const accountsKey = 'skillowave.accounts.v1'
export const sessionKey = 'skillowave.session.v1'
export const demoStudentId = 'maya-demo'
const demoStudent: StudentAccount = { id: demoStudentId, role: 'student', name: 'Maya Rahman', email: '' }

function normalizeEmail(value: string) {
  return value.trim().toLowerCase()
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254
}

function isRecord(value: unknown): value is RecordWithCredentials {
  if (typeof value !== 'object' || !value) return false
  const item = value as Record<string, unknown>
  const nonempty = (field: unknown) => typeof field === 'string' && !!field.trim()
  return typeof item.id === 'string' && /^[a-f0-9-]{36}$/.test(item.id)
    && typeof item.email === 'string' && validEmail(item.email)
    && typeof item.salt === 'string' && /^[a-f0-9]{32}$/.test(item.salt)
    && typeof item.digest === 'string' && /^[a-f0-9]{64}$/.test(item.digest)
    && (item.role === 'student' ? nonempty(item.name)
      : item.role === 'company' && nonempty(item.companyName) && nonempty(item.username)
        && (item.contactName === undefined || typeof item.contactName === 'string')
        && (item.industry === undefined || typeof item.industry === 'string')
        && (item.website === undefined || typeof item.website === 'string'))
}

function records(): RecordWithCredentials[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(accountsKey) ?? '[]')
    return Array.isArray(data) ? data.map((item: unknown) => {
      if (!item || typeof item !== 'object') return item
      const record = item as Record<string, unknown>
      if (record.role !== 'company' || record.username !== undefined || typeof record.email !== 'string') return item
      return { ...record, username: record.email.split('@')[0] }
    }).filter(isRecord) : []
  } catch { return [] }
}

export function isStudentAccountId(id: string) {
  return id === demoStudentId || demoProspectAccountIds.some(accountId => accountId === id) || records().some(account => account.id === id && account.role === 'student')
}

export function registeredCompanyName(id: string) {
  if (id === demoCompanyId) return demoCompany.companyName
  const account = records().find(item => item.id === id)
  return account?.role === 'company' ? account.companyName : undefined
}

function publicAccount(record: RecordWithCredentials): Account {
  const { salt, digest, ...account } = record
  void salt
  void digest
  return account
}

export function activeAccount(): Account | null {
  try {
    const id = localStorage.getItem(sessionKey)
    if (id === demoStudentId) return demoStudent
    if (id === demoCompanyId) return demoCompany
    const account = records().find(item => item.id === id)
    return account ? publicAccount(account) : null
  } catch { return null }
}

function startSession(account: Account) {
  localStorage.setItem(sessionKey, account.id)
  return account
}

export function startDemoCompany() {
  return startSession(demoCompany)
}

export function startDemoStudent() {
  return startSession(demoStudent)
}

export function signOut() {
  localStorage.removeItem(sessionKey)
}

function hex(bytes: Uint8Array) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
}

async function digestPassword(password: string, salt: string) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const digest = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: encoder.encode(salt), iterations: 600_000, hash: 'SHA-256' }, key, 256)
  return hex(new Uint8Array(digest))
}

async function register(account: Account, password: string) {
  if (!validEmail(account.email)) throw new Error('Enter a valid email address.')
  if (password.length < 8 || password.length > 128) throw new Error('Use a demo password with 8–128 characters.')
  if (records().some(item => item.email === account.email)) throw new Error('An account already uses that email in this browser.')
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)))
  const digest = await digestPassword(password, salt)
  const current = records()
  if (current.some(item => item.email === account.email)) throw new Error('An account already uses that email in this browser.')
  localStorage.setItem(accountsKey, JSON.stringify([...current, { ...account, salt, digest }]))
  return startSession(account)
}

export function registerStudent({ name, email, password }: StudentRegistration) {
  if (!name.trim() || name.trim().length > 120) return Promise.reject(new Error('Enter a student name up to 120 characters.'))
  return register({ id: crypto.randomUUID(), role: 'student', email: normalizeEmail(email), name: name.trim() }, password)
}

export function registerCompany(input: CompanyRegistration) {
  const companyName = input.companyName.trim()
  const username = input.username.trim()
  if (!companyName || companyName.length > 120 || !username || username.length > 120) {
    return Promise.reject(new Error('Enter the company name and account username, each up to 120 characters.'))
  }
  return register({ id: crypto.randomUUID(), role: 'company', email: normalizeEmail(input.email), companyName, username }, input.password)
}

export async function login(email: string, password: string, role?: Account['role']) {
  const account = records().find(item => item.email === normalizeEmail(email))
  if (!account || (role && account.role !== role) || password.length > 128 || await digestPassword(password, account.salt) !== account.digest) {
    throw new Error('That email and password do not match a local demo account.')
  }
  return startSession(publicAccount(account))
}

let studentScope = ''

export function scopeStudentStorage(account: StudentAccount) {
  studentScope = account.id === demoStudentId ? '' : 'skillowave.student.' + account.id + ':'
}

export function studentKey(key: string) {
  return studentScope + key
}

export const studentStorage = {
  getItem: (key: string) => localStorage.getItem(studentKey(key)),
  setItem: (key: string, value: string) => localStorage.setItem(studentKey(key), value),
  removeItem: (key: string) => localStorage.removeItem(studentKey(key)),
}
