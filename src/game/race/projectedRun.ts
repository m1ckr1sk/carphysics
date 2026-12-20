import { SHIFT_WINDOWS } from './shiftWindows.js'
import { simulateRun } from './simulateRun.js'
import type { RaceStartConfig } from './types.js'

/** Time for a clean run: instant launch, perfect shifts, no nitrous. Null if the car cannot finish. */
export const projectRunMs = (config: Pick<RaceStartConfig, 'car' | 'track'>): number | null =>
  simulateRun(config, { reactionMs: 0, shiftRpm: SHIFT_WINDOWS.perfectMinRpm, nitrousBursts: 0 }).finishMs
