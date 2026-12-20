import { createPlaceholderRaceEngineBridge } from './raceEngineBridge.js'
import type { RaceStartConfig } from './types.js'

const STEP_MS = 1000 / 60
const MAX_RUN_MS = 60_000
const NITROUS_INTERVAL_MS = 1000
const NITROUS_BURST_MS = 950
const ROLL_OUT_DECAY_PER_SECOND = 1.2

/** How a computer driver handles the car. */
export interface DriverProfile {
  reactionMs: number
  shiftRpm: number
  nitrousBursts: number
}

export interface RunSample {
  distanceMeters: number
  speedKph: number
  gear: number
  isBoosting: boolean
}

export interface SimulatedRun {
  /** Time from green to the finish line, or null if the car did not finish within a minute. */
  finishMs: number | null
  samples: readonly RunSample[]
}

/**
 * Drives a full run on the live race engine. The same car, track and driver always give the same run,
 * whatever frame rate the player's device reaches.
 */
export const simulateRun = (
  { car, track }: Pick<RaceStartConfig, 'car' | 'track'>,
  driver: DriverProfile,
): SimulatedRun => {
  const engine = createPlaceholderRaceEngineBridge({ debug: false })
  let telemetry = engine.stageRace({ car, track })
  let burstsLeft = driver.nitrousBursts
  let lastBurstMs = driver.reactionMs
  let boostEndsMs = 0
  let isThrottleOpen = false
  const samples: RunSample[] = []

  const record = (): void => {
    const { distanceMeters, speedKph, gear, elapsedMs } = telemetry
    samples.push({ distanceMeters, speedKph, gear, isBoosting: elapsedMs < boostEndsMs })
  }
  record()

  while (engine.getStatus() === 'running' && telemetry.elapsedMs < MAX_RUN_MS) {
    if (!isThrottleOpen && telemetry.elapsedMs >= driver.reactionMs) {
      engine.setThrottlePressed(true)
      isThrottleOpen = true
    }
    if (burstsLeft > 0 && isThrottleOpen && telemetry.elapsedMs - lastBurstMs >= NITROUS_INTERVAL_MS) {
      engine.triggerNitrous()
      burstsLeft -= 1
      lastBurstMs = telemetry.elapsedMs
      boostEndsMs = telemetry.elapsedMs + NITROUS_BURST_MS
    }
    telemetry = engine.tick(STEP_MS)
    if (telemetry.rpm >= driver.shiftRpm) {
      telemetry = engine.shiftUp()
    }
    record()
  }

  return { finishMs: engine.getStatus() === 'finished' ? telemetry.elapsedMs : null, samples }
}

/** State of a simulated run at any moment, including the roll-out past the line. */
export const sampleRun = ({ samples }: SimulatedRun, elapsedMs: number): RunSample => {
  const position = Math.max(0, elapsedMs) / STEP_MS
  const lastIndex = samples.length - 1
  const index = Math.min(lastIndex, Math.floor(position))
  const current = samples[index] ?? { distanceMeters: 0, speedKph: 0, gear: 1, isBoosting: false }
  const next = samples[index + 1]

  if (next) {
    const distanceMeters =
      current.distanceMeters + (next.distanceMeters - current.distanceMeters) * (position - index)
    return { ...current, distanceMeters }
  }

  const secondsPastEnd = ((position - lastIndex) * STEP_MS) / 1000
  const slowing = Math.exp(-ROLL_OUT_DECAY_PER_SECOND * secondsPastEnd)
  const rollOutMeters = ((current.speedKph / 3.6) * (1 - slowing)) / ROLL_OUT_DECAY_PER_SECOND
  return {
    ...current,
    distanceMeters: current.distanceMeters + rollOutMeters,
    speedKph: current.speedKph * slowing,
    isBoosting: false,
  }
}
