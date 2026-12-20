import type { CarDefinition, CarPerformance } from '../../data/cars/cars.js'
import type { TrackDefinition } from '../../data/tracks/tracks.js'

import type { StartLight, StartSequence } from './startSequence.js'

export type RaceStatus = 'idle' | 'countdown' | 'running' | 'finished'

export type ShiftRating = 'none' | 'perfect' | 'good' | 'early' | 'late'

export interface RaceTelemetry {
  elapsedMs: number
  speedKph: number
  rpm: number
  gear: number
  distanceMeters: number
  reactionMs: number | null
  nitrousCharge: number
  lastShiftRating: ShiftRating
  /** The race clock starts at zero on green. */
  startLight: StartLight
  /** The throttle was pressed before green, so the launch will lose traction. */
  jumpedStart: boolean
  wheelspin: boolean
}

export interface RaceStartConfig {
  car: CarDefinition & CarPerformance
  track: TrackDefinition
  /** Lights shown before the race runs. Without one, the race runs at once. */
  startSequence?: StartSequence
  /** Bottle level at the start, from 0 to 1. Full if not given. */
  nitrousCharge?: number
}

export interface RaceEngineBridge {
  stageRace(config: RaceStartConfig): RaceTelemetry
  setThrottlePressed(isPressed: boolean): void
  shiftUp(): RaceTelemetry
  triggerNitrous(): RaceTelemetry
  tick(deltaMs: number): RaceTelemetry
  reset(): RaceTelemetry
  getStatus(): RaceStatus
  getTelemetry(): RaceTelemetry
}
