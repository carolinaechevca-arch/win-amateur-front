import type { MockTournament, TournamentDraft } from '../types/tournament'

const MOCK_TOURNAMENTS_KEY = 'win-amateur:mock-tournaments'

function normalizeTournamentName(name: string) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toUpperCase()
    .slice(0, 80)
}

function randomHex(length: number) {
  return Array.from(crypto.getRandomValues(new Uint8Array(Math.ceil(length / 2))))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, length)
    .toUpperCase()
}

export function createMockTournament(draft: TournamentDraft): MockTournament {
  const tournament: MockTournament = {
    ...draft,
    id: crypto.randomUUID(),
    code: `${normalizeTournamentName(draft.name)}-${randomHex(10)}`,
    status: 'PREPARATION',
    createdAt: new Date().toISOString(),
  }
  const stored = sessionStorage.getItem(MOCK_TOURNAMENTS_KEY)
  const tournaments = stored ? JSON.parse(stored) as MockTournament[] : []
  sessionStorage.setItem(MOCK_TOURNAMENTS_KEY, JSON.stringify([...tournaments, tournament]))
  return tournament
}
