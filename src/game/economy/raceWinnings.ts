const MINIMUM_WINNINGS = 500
const FULL_DISTANCE_WINNINGS = 4200
const WINNINGS_PER_KPH = 7
const LOSER_SHARE = 0.55

interface RunSummary {
  distanceMeters: number
  speedKph: number
}

interface RaceStakes {
  won: boolean
  /** How much more than the basic purse this rival is worth, to the winner only. */
  payoutMultiplier: number
  /** How much more this track pays, to winner and loser alike. */
  trackMultiplier?: number
}

/**
 * Cash paid for a finished run. The loser earns a share of the basic purse only,
 * so losing to a tough rival never pays better than beating an easy one.
 */
export const calculateRaceWinnings = (
  run: RunSummary,
  trackLengthMeters: number,
  { won, payoutMultiplier, trackMultiplier = 1 }: RaceStakes,
): number => {
  const basicPurse =
    (run.distanceMeters / Math.max(trackLengthMeters, 1)) * FULL_DISTANCE_WINNINGS + run.speedKph * WINNINGS_PER_KPH
  return Math.max(MINIMUM_WINNINGS, Math.round(basicPurse * trackMultiplier * (won ? payoutMultiplier : LOSER_SHARE)))
}
