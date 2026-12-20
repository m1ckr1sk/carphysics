import { afterEach, describe, expect, it } from 'vitest'

import { carCatalogById } from '../src/data/cars/cars.js'
import { opponentCatalog } from '../src/data/opponents/opponents.js'
import { trackCatalogById } from '../src/data/tracks/tracks.js'
import { getRefillCost } from '../src/game/economy/nitrousRefill.js'
import { canBoost, afterBurst } from '../src/game/race/nitrous.js'
import { createPlaceholderRaceEngineBridge } from '../src/game/race/raceEngineBridge.js'
import { useGarageStore } from '../src/ui/stores/garageStore.js'
import { startPersistence } from '../src/ui/stores/persistence.js'
import { usePlayerStore } from '../src/ui/stores/playerStore.js'
import { refillNitrous } from '../src/ui/stores/purchases.js'

const track = trackCatalogById.industrial_raceway
const car = carCatalogById.starter_hatch
const STEP_MS = 1000 / 60

const resetStores = (): void => {
  usePlayerStore.setState(usePlayerStore.getInitialState(), true)
  useGarageStore.setState(useGarageStore.getInitialState(), true)
}
afterEach(resetStores)

const race = (nitrousCharge?: number) => {
  const engine = createPlaceholderRaceEngineBridge({ debug: false })
  engine.stageRace({ car, track, nitrousCharge })
  engine.setThrottlePressed(true)
  return engine
}

describe('nitrous bottle', () => {
  it('starts the race at the level the player left it', () => {
    expect(race(0.4).getTelemetry().nitrousCharge).toBe(0.4)
    expect(race().getTelemetry().nitrousCharge).toBe(1)
  })

  it('gives exactly five bursts from a full bottle and never refills during a race', () => {
    const engine = race(1)
    for (let burst = 0; burst < 7; burst += 1) {
      engine.triggerNitrous()
      for (let step = 0; step < 90; step += 1) engine.tick(STEP_MS)
    }
    expect(engine.getTelemetry().nitrousCharge).toBe(0)
    let charge = 1
    for (let burst = 0; burst < 5; burst += 1) charge = afterBurst(charge)
    expect(charge).toBe(0)
    expect(canBoost(0.19)).toBe(false)
  })

  it('does nothing when the bottle is empty', () => {
    const empty = race(0)
    const unused = race(0)
    empty.triggerNitrous()
    for (let step = 0; step < 60; step += 1) {
      empty.tick(STEP_MS)
      unused.tick(STEP_MS)
    }
    expect(empty.getTelemetry()).toEqual(unused.getTelemetry())
  })

  it('costs $250 a burst to refill', () => {
    expect(getRefillCost(1)).toBe(0)
    expect(getRefillCost(0.8)).toBe(250)
    expect(getRefillCost(0)).toBe(1250)
    expect(getRefillCost(0.5)).toBe(625)
  })
})

describe('refilling nitrous', () => {
  it('takes the price and fills only that car', () => {
    useGarageStore.getState().addCar('bolt_coupe')
    useGarageStore.getState().setNitrousCharge('starter_hatch', 0.2)
    useGarageStore.getState().setNitrousCharge('bolt_coupe', 0.4)
    usePlayerStore.setState({ cash: 1000 })
    expect(refillNitrous('starter_hatch')).toBe('refilled')
    expect(usePlayerStore.getState().cash).toBe(0)
    expect(useGarageStore.getState().nitrousCharge).toEqual({ starter_hatch: 1, bolt_coupe: 0.4 })
  })

  it('changes nothing when the sale fails', () => {
    useGarageStore.getState().setNitrousCharge('starter_hatch', 0)
    usePlayerStore.setState({ cash: 1249 })
    expect(refillNitrous('starter_hatch')).toBe('notEnoughCash')
    expect(refillNitrous('night_stallion')).toBe('carNotOwned')
    useGarageStore.getState().setNitrousCharge('starter_hatch', 1)
    expect(refillNitrous('starter_hatch')).toBe('alreadyFull')
    expect(usePlayerStore.getState().cash).toBe(1249)
  })

  it('is saved, and older saves load with full bottles', () => {
    let saved: string | null = null
    const storage = { getItem: () => saved, setItem: (_key: string, value: string) => void (saved = value) }
    const session = startPersistence(storage)
    useGarageStore.getState().setNitrousCharge('starter_hatch', 0.6)
    session.stop()
    resetStores()
    startPersistence(storage).stop()
    expect(useGarageStore.getState().nitrousCharge.starter_hatch).toBe(0.6)

    saved = JSON.stringify({ version: 1, player: { cash: 5 }, garage: { ownedCarIds: ['starter_hatch'] } })
    startPersistence(storage).stop()
    expect(useGarageStore.getState().nitrousCharge).toEqual({ starter_hatch: 1 })
    saved = JSON.stringify({ version: 1, player: {}, garage: { ownedCarIds: ['starter_hatch'], nitrousCharge: { starter_hatch: 7 } } })
    startPersistence(storage).stop()
    expect(useGarageStore.getState().nitrousCharge).toEqual({ starter_hatch: 1 })
  })

  it('leaves rivals with enough gas for every burst they plan', () => {
    expect(Math.max(...opponentCatalog.map(({ nitrousBursts }) => nitrousBursts))).toBeLessThanOrEqual(5)
  })
})
