import { describe, expect, it } from 'vitest'

import { carCatalogById } from '../src/data/cars/cars.js'
import { trackCatalogById } from '../src/data/tracks/tracks.js'
import { createPlaceholderRaceEngineBridge } from '../src/game/race/raceEngineBridge.js'

describe('Race engine bridge gear behavior', () => {
  it('reduces rpm on a shift and continues accelerating after the next gear', () => {
    const engine = createPlaceholderRaceEngineBridge()
    const car = carCatalogById.starter_hatch
    const track = trackCatalogById.industrial_raceway

    engine.stageRace({ car, track })
    engine.setThrottlePressed(true)

    for (let step = 0; step < 120; step += 1) {
      engine.tick(50)
    }

    const beforeShift = engine.getTelemetry()
    expect(beforeShift.gear).toBe(1)

    engine.shiftUp()
    const afterShift = engine.getTelemetry()

    expect(afterShift.gear).toBe(2)
    expect(afterShift.rpm).toBeLessThan(beforeShift.rpm)

    for (let step = 0; step < 120; step += 1) {
      engine.tick(50)
    }

    const afterRun = engine.getTelemetry()
    expect(afterRun.speedKph).toBeGreaterThan(beforeShift.speedKph)
  })
})
