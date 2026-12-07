export type TournamentPrivacy = 'PUBLIC' | 'PRIVATE' | 'UNLISTED'
export type CompetitionFormat = 'ROUND_ROBIN' | 'GROUPS' | 'KNOCKOUT' | 'QUADRANGULAR'

export interface TournamentDraft {
  name: string
  description: string
  sport: string
  privacy: TournamentPrivacy
  startDate: string
  estimatedEndDate: string
  minTeams: number
  maxTeams: number
  minPlayersPerTeam: number
  maxPlayersPerTeam: number
  registrationFee: number
  currency: string
  format: CompetitionFormat
  matchMode: 'SINGLE' | 'HOME_AWAY'
  groupCount: number
  qualifiersPerGroup: number
  pointsWin: number
  pointsDraw: number
  pointsLoss: number
  tiebreakers: string[]
  features: Record<string, boolean>
  yellowCardFine: number
  redCardFine: number
  yellowCardThreshold: number
  suspensionMatches: number
  locationName: string
  city: string
  address: string
  countryCode: string
  venueName: string
  surfaceType: string
  regulationFileName: string
}

export interface MockTournament extends TournamentDraft {
  id: string
  code: string
  status: 'PREPARATION'
  createdAt: string
}
