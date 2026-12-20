import type { TrackDefinition } from '../../data/tracks/tracks.js'
import type { OpponentDefinition } from '../../data/opponents/opponents.js'
import { calculateRaceWinnings } from '../economy/raceWinnings.js'
import type { RaceTelemetry } from './types.js'

export interface RaceOutcome {
  won: boolean
  /** Gap between the two finish times, or null if the rival did not finish. */
  marginMs: number | null
  cashWon: number
  reputationWon: number
}

/** The lower time from green wins. A dead heat goes to the player. */
export const decideRace = (
  telemetry: RaceTelemetry,
  rivalFinishMs: number | null,
  { lengthMeters, purseMultiplier }: Pick<TrackDefinition, 'lengthMeters' | 'purseMultiplier'>,
  { payoutMultiplier, reputation }: Pick<OpponentDefinition, 'payoutMultiplier' | 'reputation'>,
): RaceOutcome => {
  const won = rivalFinishMs === null || telemetry.elapsedMs <= rivalFinishMs
  return {
    won,
    marginMs: rivalFinishMs === null ? null : Math.abs(rivalFinishMs - telemetry.elapsedMs),
    cashWon: calculateRaceWinnings(telemetry, lengthMeters, { won, payoutMultiplier, trackMultiplier: purseMultiplier }),
    reputationWon: won ? reputation : 0,
  }
}
