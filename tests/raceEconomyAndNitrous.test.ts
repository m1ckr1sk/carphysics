import { describe, expect, it } from 'vitest'

import { carCatalog, carCatalogById } from '../src/data/cars/cars.js'
import { trackCatalogById } from '../src/data/tracks/tracks.js'
import { calculateRaceWinnings } from '../src/game/economy/raceWinnings.js'
import { projectRunMs } from '../src/game/race/projectedRun.js'
import { createPlaceholderRaceEngineBridge } from '../src/game/race/raceEngineBridge.js'
import { SHIFT_WINDOWS } from '../src/game/race/shiftWindows.js'
import { usePlayerStore } from '../src/ui/stores/playerStore.js'

const track = trackCatalogById.industrial_raceway
const car = carCatalogById.starter_hatch
const STEP_MS = 1000 / 60

const stage = () => {
  const engine = createPlaceholderRaceEngineBridge({ debug: false })
  engine.stageRace({ car, track })
  engine.setThrottlePressed(true)
  return engine
}

describe('nitrous', () => {
  it('makes the car faster than the same run without it', () => {
    const boosted = stage()
    const normal = stage()
    boosted.triggerNitrous()
    for (let step = 0; step < 60; step += 1) {
      boosted.tick(STEP_MS)
      normal.tick(STEP_MS)
    }
    expect(boosted.getTelemetry().speedKph).toBeGreaterThan(normal.getTelemetry().speedKph)
    expect(boosted.getTelemetry().distanceMeters).toBeGreaterThan(normal.getTelemetry().distanceMeters)
  })

  it('does not push the car with the throttle closed', () => {
    const engine = stage()
    engine.setThrottlePressed(false)
    engine.triggerNitrous()
    engine.tick(STEP_MS)
    expect(engine.getTelemetry().speedKph).toBe(0)
  })

  it('stops boosting when the burst ends', () => {
    const accelerationAfter = (useNitrous: boolean): number => {
      const engine = stage()
      if (useNitrous) engine.triggerNitrous()
      for (let step = 0; step < 90; step += 1) engine.tick(STEP_MS)
      const before = engine.getTelemetry().speedKph
      for (let step = 0; step < 60; step += 1) engine.tick(STEP_MS)
      return engine.getTelemetry().speedKph - before
    }
    expect(accelerationAfter(true)).toBeLessThanOrEqual(accelerationAfter(false) + 1)
  })
})

describe('projected run', () => {
  it('matches a clean run on the live engine', () => {
    const engine = stage()
    while (engine.getStatus() === 'running') {
      if (engine.tick(STEP_MS).rpm >= SHIFT_WINDOWS.perfectMinRpm) engine.shiftUp()
    }
    expect(projectRunMs({ car, track })).toBeCloseTo(engine.getTelemetry().elapsedMs, 3)
  })

  it('finishes for every car and is quicker for higher tiers', () => {
    const times = carCatalog.map((entry) => projectRunMs({ car: entry, track }) ?? Number.POSITIVE_INFINITY)
    expect(times.every(Number.isFinite)).toBe(true)
    expect(times).toEqual([...times].sort((a, b) => b - a))
  })
})

describe('winnings', () => {
  it('pays for distance and speed, with a minimum', () => {
    expect(calculateRaceWinnings({ distanceMeters: 402, speedKph: 138 }, 402, { won: true, payoutMultiplier: 1 })).toBe(5166)
    expect(calculateRaceWinnings({ distanceMeters: 0, speedKph: 0 }, 402, { won: true, payoutMultiplier: 1 })).toBe(500)
  })

  it('adds cash to the player balance', () => {
    const before = usePlayerStore.getState().cash
    usePlayerStore.getState().addCash(5166)
    expect(usePlayerStore.getState().cash).toBe(before + 5166)
  })
})
