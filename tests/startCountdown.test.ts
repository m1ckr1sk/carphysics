import { describe, expect, it } from 'vitest'

import { carCatalog, carCatalogById, type CarDefinition } from '../src/data/cars/cars.js'
import { trackCatalogById } from '../src/data/tracks/tracks.js'
import { createPlaceholderRaceEngineBridge } from '../src/game/race/raceEngineBridge.js'
import { SHIFT_WINDOWS } from '../src/game/race/shiftWindows.js'
import { AMBER_MAX_MS, AMBER_MIN_MS, createStartSequence } from '../src/game/race/startSequence.js'

const TICK_MS = 10
const SEQUENCE = { redMs: 1500, amberMs: 1000 }
const COUNTDOWN_MS = SEQUENCE.redMs + SEQUENCE.amberMs

const stage = (car: CarDefinition = carCatalogById.starter_hatch) => {
  const engine = createPlaceholderRaceEngineBridge({ debug: false })
  engine.stageRace({ car, track: trackCatalogById.industrial_raceway, startSequence: SEQUENCE })
  const run = (durationMs: number) => {
    for (let time = 0; time < durationMs; time += TICK_MS) engine.tick(TICK_MS)
  }
  const finish = (): number => {
    while (engine.getStatus() === 'running') {
      if (engine.tick(TICK_MS).rpm >= SHIFT_WINDOWS.perfectMinRpm) engine.shiftUp()
    }
    return engine.getTelemetry().elapsedMs
  }
  return { engine, run, finish }
}

describe('start sequence', () => {
  it('varies the amber time within its limits', () => {
    expect(createStartSequence(() => 0).amberMs).toBe(AMBER_MIN_MS)
    expect(createStartSequence(() => 1).amberMs).toBe(AMBER_MAX_MS)
    expect(new Set(Array.from({ length: 50 }, () => createStartSequence().amberMs)).size).toBeGreaterThan(10)
  })

  it('shows red, then amber, then green', () => {
    const { engine, run } = stage()
    expect(engine.getTelemetry().startLight).toBe('red')
    run(SEQUENCE.redMs)
    expect(engine.getTelemetry().startLight).toBe('amber')
    run(SEQUENCE.amberMs - TICK_MS)
    expect(engine.getStatus()).toBe('countdown')
    run(TICK_MS)
    expect(engine.getTelemetry().startLight).toBe('green')
    expect(engine.getStatus()).toBe('running')
  })

  it('starts the clock on green, including time left over in that frame', () => {
    const { engine, run } = stage()
    run(COUNTDOWN_MS - TICK_MS)
    engine.tick(40)
    expect(engine.getTelemetry().elapsedMs).toBeCloseTo(30)
    run(270)
    engine.setThrottlePressed(true)
    run(TICK_MS)
    expect(engine.getTelemetry().reactionMs).toBeCloseTo(310)
    expect(engine.getTelemetry()).toMatchObject({ jumpedStart: false, wheelspin: false })
  })

  it('does not allow shifts or nitrous before green', () => {
    const { engine } = stage()
    engine.shiftUp()
    engine.triggerNitrous()
    expect(engine.getTelemetry()).toMatchObject({ gear: 1, nitrousCharge: 1 })
  })
})

describe('pressing early', () => {
  it('spins the wheels on the line without moving the car', () => {
    const { engine, run } = stage()
    engine.setThrottlePressed(true)
    run(500)
    expect(engine.getTelemetry()).toMatchObject({ wheelspin: true, jumpedStart: true, speedKph: 0, distanceMeters: 0 })
    engine.setThrottlePressed(false)
    run(TICK_MS)
    expect(engine.getTelemetry()).toMatchObject({ wheelspin: false, jumpedStart: true })
  })

  it('still spins the launch if the player lets go before green', () => {
    const { engine, run } = stage()
    engine.setThrottlePressed(true)
    engine.setThrottlePressed(false)
    run(COUNTDOWN_MS + 300)
    expect(engine.getTelemetry().wheelspin).toBe(false)
    engine.setThrottlePressed(true)
    run(TICK_MS)
    expect(engine.getTelemetry().wheelspin).toBe(true)
  })

  it('regains grip, and never revs into the shift window while spinning', () => {
    const { engine, run } = stage()
    engine.setThrottlePressed(true)
    run(COUNTDOWN_MS + 200)
    expect(engine.getTelemetry().rpm).toBeLessThan(SHIFT_WINDOWS.goodMinRpm)
    run(1500)
    expect(engine.getTelemetry().wheelspin).toBe(false)
  })

  it.each(carCatalog)('costs $name more than a slow 0.4s reaction, but under a second', (car) => {
    const clean = stage(car)
    clean.run(COUNTDOWN_MS + 400)
    clean.engine.setThrottlePressed(true)
    const cleanMs = clean.finish()

    const jumped = stage(car)
    jumped.engine.setThrottlePressed(true)
    jumped.run(COUNTDOWN_MS)
    const jumpedMs = jumped.finish()

    expect(jumpedMs).toBeGreaterThan(cleanMs)
    expect(jumpedMs - (cleanMs - 400)).toBeLessThan(1000)
  })
})
