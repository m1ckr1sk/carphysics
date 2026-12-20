import type { RaceOutcome } from './raceOutcome.js'
import type { RaceStatus, RaceTelemetry, ShiftRating } from './types.js'

export type SoundId =
  | 'click'
  | 'lightOn'
  | 'lightGo'
  | 'nitrous'
  | 'win'
  | 'lose'
  | 'purchase'
  | `shift-${Exclude<ShiftRating, 'none'>}`

export interface RaceSnapshot {
  status: RaceStatus
  telemetry: RaceTelemetry
  outcome: RaceOutcome | null
}

/** A nitrous press takes a fifth of the bottle at once. Recharging only ever adds. */
const NITROUS_DROP = 0.1

/** Works out which one-shot sounds a change in the race should trigger. */
export const detectRaceSounds = (before: RaceSnapshot, after: RaceSnapshot): readonly SoundId[] => {
  if (after.status === 'idle') return []
  const sounds: SoundId[] = []
  const wasStaged = before.status === 'idle' || (before.status === 'finished' && after.status === 'countdown')

  if (wasStaged || before.telemetry.startLight !== after.telemetry.startLight) {
    sounds.push(after.telemetry.startLight === 'green' ? 'lightGo' : 'lightOn')
  }
  if (!wasStaged) {
    const { lastShiftRating } = after.telemetry
    if (after.telemetry.gear > before.telemetry.gear && lastShiftRating !== 'none') {
      sounds.push(`shift-${lastShiftRating}`)
    }
    if (after.telemetry.nitrousCharge < before.telemetry.nitrousCharge - NITROUS_DROP) sounds.push('nitrous')
  }
  if (after.outcome && !before.outcome) sounds.push(after.outcome.won ? 'win' : 'lose')
  return sounds
}
