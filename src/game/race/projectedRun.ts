import { createPlaceholderRaceEngineBridge } from './raceEngineBridge.js'
import { SHIFT_WINDOWS } from './shiftWindows.js'
import type { RaceStartConfig } from './types.js'

const STEP_MS = 1000 / 60
const MAX_PROJECTED_MS = 60_000

/**
 * Time for a clean run: instant launch, perfect shifts, no nitrous.
 * Uses the live race engine so the figure always matches what the player can achieve.
 * Returns null if the car cannot finish within a minute.
 */
export const projectRunMs = (config: RaceStartConfig): number | null => {
  const engine = createPlaceholderRaceEngineBridge({ debug: false })
  engine.stageRace(config)
  engine.setThrottlePressed(true)

  while (engine.getTelemetry().elapsedMs < MAX_PROJECTED_MS) {
    const telemetry = engine.tick(STEP_MS)
    if (engine.getStatus() === 'finished') {
      return telemetry.elapsedMs
    }
    if (telemetry.rpm >= SHIFT_WINDOWS.perfectMinRpm) {
      engine.shiftUp()
    }
  }

  return null
}
