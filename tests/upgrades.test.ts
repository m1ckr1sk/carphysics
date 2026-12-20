import { afterEach, describe, expect, it } from 'vitest'

import { carCatalog, carCatalogById } from '../src/data/cars/cars.js'
import { opponentCatalog } from '../src/data/opponents/opponents.js'
import { trackCatalogById } from '../src/data/tracks/tracks.js'
import { UPGRADE_CATEGORIES, upgradeCatalog } from '../src/data/upgrades/upgrades.js'
import { simulateRun } from '../src/game/race/simulateRun.js'
import { describeModifiers, getNextUpgrade, tuneCar, type UpgradeLevels } from '../src/game/upgrades/tuning.js'
import { SAVE_KEY } from '../src/services/save/saveGame.js'
import { useGarageStore } from '../src/ui/stores/garageStore.js'
import { startPersistence } from '../src/ui/stores/persistence.js'
import { usePlayerStore } from '../src/ui/stores/playerStore.js'
import { purchaseUpgrade } from '../src/ui/stores/purchases.js'

const track = trackCatalogById.industrial_raceway
const CLEAN_DRIVER = { reactionMs: 250, shiftRpm: 7650, nitrousBursts: 4 }
const time = (car: (typeof carCatalog)[number], levels: UpgradeLevels = {}): number =>
  simulateRun({ car: tuneCar(car, levels), track }, CLEAN_DRIVER).finishMs ?? Number.POSITIVE_INFINITY
const FULL: UpgradeLevels = Object.fromEntries(UPGRADE_CATEGORIES.map((c) => [c, upgradeCatalog[c].length]))

const resetStores = (): void => {
  usePlayerStore.setState(usePlayerStore.getInitialState(), true)
  useGarageStore.setState(useGarageStore.getInitialState(), true)
}
afterEach(resetStores)

const createStorage = (initial?: string) => {
  let saved: string | null = initial ?? null
  return {
    getItem: (key: string) => (key === SAVE_KEY ? saved : null),
    setItem: (key: string, value: string) => {
      if (key === SAVE_KEY) saved = value
    },
  }
}

describe('tuning', () => {
  it('leaves a car with no parts exactly as it left the factory', () => {
    const factory = carCatalogById.starter_hatch
    expect(tuneCar(factory)).toMatchObject(factory)
    expect(time(factory)).toBe(simulateRun({ car: factory, track }, CLEAN_DRIVER).finishMs)
  })

  it('stacks stages without touching the factory figures', () => {
    const before = structuredClone(carCatalogById.starter_hatch)
    expect(tuneCar(carCatalogById.starter_hatch, { engine: 2 }).horsepower).toBe(Math.round(148 * 1.06 * 1.07))
    expect(carCatalogById.starter_hatch).toEqual(before)
  })

  it.each(carCatalog)('makes $name faster with every stage of every part', (car) => {
    for (const category of UPGRADE_CATEGORIES) {
      const times = [0, 1, 2, 3].map((level) => time(car, { [category]: level }))
      times.slice(1).forEach((value, index) => expect(value, `${category} ${index + 1}`).toBeLessThan(times[index] ?? 0))
    }
  })

  it('still rewards driving: a fully built car loses to the champion if driven badly', () => {
    const car = carCatalogById.starter_hatch
    const champion = simulateRun({ car, track }, opponentCatalog.at(-1)!).finishMs ?? 0
    const sloppy = { reactionMs: 1500, shiftRpm: 5000, nitrousBursts: 0 }
    expect(simulateRun({ car: tuneCar(car, FULL), track }, sloppy).finishMs).toBeGreaterThan(champion)
  })

  it('describes parts by what they change', () => {
    expect(describeModifiers({ horsepower: 1.08 })).toBe('+8% power')
    expect(describeModifiers({ dragMultiplier: 0.95, weightKg: 0.96 })).toBe('-4% weight, -5% drag')
  })
})

describe('buying an upgrade', () => {
  const [first, second] = upgradeCatalog.engine

  it('takes the price and fits the part to that car only', () => {
    usePlayerStore.setState({ cash: first?.cost ?? 0 })
    expect(purchaseUpgrade('starter_hatch', 'engine')).toBe('fitted')
    expect(usePlayerStore.getState().cash).toBe(0)
    expect(useGarageStore.getState().upgradeLevels).toEqual({ starter_hatch: { engine: 1 } })
    expect(getNextUpgrade({ engine: 1 }, 'engine')).toBe(second)
  })

  it('changes nothing when the sale fails', () => {
    usePlayerStore.setState({ cash: (first?.cost ?? 0) - 1 })
    expect(purchaseUpgrade('starter_hatch', 'engine')).toBe('notEnoughCash')
    usePlayerStore.setState({ cash: 1_000_000 })
    expect(purchaseUpgrade('night_stallion', 'engine')).toBe('carNotOwned')
    expect(usePlayerStore.getState().cash).toBe(1_000_000)
    expect(useGarageStore.getState().upgradeLevels).toEqual({})
  })

  it('stops charging once every stage is fitted', () => {
    const total = upgradeCatalog.engine.reduce((sum, { cost }) => sum + cost, 0)
    usePlayerStore.setState({ cash: total * 2 })
    for (const _stage of upgradeCatalog.engine) expect(purchaseUpgrade('bolt_coupe', 'engine')).toBe('fitted')
    expect(purchaseUpgrade('bolt_coupe', 'engine')).toBe('fullyUpgraded')
    expect(usePlayerStore.getState().cash).toBe(total)
  })
})

describe('saving upgrades', () => {
  it('keeps fitted parts after a restart', () => {
    const storage = createStorage()
    const session = startPersistence(storage)
    purchaseUpgrade('bolt_coupe', 'traction')
    session.stop()
    resetStores()
    startPersistence(storage).stop()
    expect(useGarageStore.getState().upgradeLevels.bolt_coupe).toEqual({ traction: 1 })
  })

  it('loads older saves, and repairs stages that do not exist', () => {
    const load = (garage: object): void =>
      startPersistence(createStorage(JSON.stringify({ version: 1, player: { cash: 5 }, garage }))).stop()
    const ownedCarIds = ['starter_hatch']
    load({ ownedCarIds, selectedCarId: 'starter_hatch' })
    expect(usePlayerStore.getState().cash).toBe(5)
    expect(useGarageStore.getState().upgradeLevels.starter_hatch).toEqual({})
    load({ ownedCarIds, upgradeLevels: { starter_hatch: { engine: 99, nitrous: -1, warp: 2 }, night_stallion: { engine: 1 } } })
    expect(useGarageStore.getState().upgradeLevels).toEqual({ starter_hatch: { engine: 3 } })
  })
})
