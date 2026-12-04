import { studentStorage } from '../auth/auth-store'
import type { MentorMode } from './mentor-engine'

export const modes = [
  { id: 'tutor', label: 'Academic Tutor' },
  { id: 'learning', label: 'Learning Guide' },
  { id: 'career', label: 'Career Mentor' },
  { id: 'project', label: 'Project Guide' },
] as const satisfies readonly { id: MentorMode; label: string }[]

export type MentorTurn = {
  id: string
  prompt: string
  mode: MentorMode
  sentAt: number
  answeredAt?: number
  completed?: boolean
}

export type Conversation = { id: string; title: string; turns: MentorTurn[] }
export type MentorHandoff = { id: string; prompt: string; mode?: MentorMode }
const storageKey = 'skillowave.mentor.conversations.v1'

function isTimestamp(value: unknown): value is number {
  return typeof value === 'number' && !Number.isNaN(new Date(value).getTime())
}

function isTurn(value: unknown): value is MentorTurn {
  if (!value || typeof value !== 'object') return false
  const turn = value as Partial<MentorTurn>
  return typeof turn.id === 'string' && typeof turn.prompt === 'string' && turn.prompt.trim().length > 0
    && modes.some(mode => mode.id === turn.mode) && isTimestamp(turn.sentAt)
    && isTimestamp(turn.answeredAt) && (turn.completed === undefined || typeof turn.completed === 'boolean')
}

function isConversation(value: unknown): value is Conversation {
  if (!value || typeof value !== 'object') return false
  const entry = value as Partial<Conversation>
  return typeof entry.id === 'string' && typeof entry.title === 'string' && entry.title.trim().length > 0
    && Array.isArray(entry.turns) && entry.turns.length > 0 && entry.turns.every(isTurn)
}

export function loadConversations(): Conversation[] {
  try {
    const data: unknown = JSON.parse(studentStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(data) ? data.filter(isConversation) : []
  } catch {
    return []
  }
}

export function persistConversations(conversations: Conversation[]) {
  try {
    const finished = conversations.map(entry => ({ ...entry, turns: entry.turns.filter(turn => turn.answeredAt !== undefined) }))
    studentStorage.setItem(storageKey, JSON.stringify(finished.filter(entry => entry.turns.length)))
  } catch {
    // In-memory history still works when browser storage is unavailable.
  }
}
