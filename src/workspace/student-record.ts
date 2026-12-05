import { activeAccount, studentKey, studentStorage } from '../auth/auth-store'

export async function updateStudentRecord<T>(
  expectedStudentId: string, key: string, load: () => T, update: (current: T) => T,
) {
  function persist() {
    const account = activeAccount()
    if (account?.role !== 'student' || account.id !== expectedStudentId) {
      throw new Error('Your account changed. Sign in again and retry.')
    }
    const next = update(load())
    studentStorage.setItem(key, JSON.stringify(next))
    return next
  }
  return navigator.locks ? navigator.locks.request(studentKey(key), persist) : persist()
}
