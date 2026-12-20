const MINIMUM_WINNINGS = 500
const FULL_DISTANCE_WINNINGS = 4200
const WINNINGS_PER_KPH = 7

interface RunSummary {
  distanceMeters: number
  speedKph: number
}

/** Cash paid for a finished run. */
export const calculateRaceWinnings = (run: RunSummary, trackLengthMeters: number): number =>
  Math.max(
    MINIMUM_WINNINGS,
    Math.round(
      (run.distanceMeters / Math.max(trackLengthMeters, 1)) * FULL_DISTANCE_WINNINGS + run.speedKph * WINNINGS_PER_KPH,
    ),
  )
