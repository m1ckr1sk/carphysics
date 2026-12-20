import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DAMAGED_SAVE_KEY, SAVE_KEY } from '../src/services/save/saveGame.js'
import { useGarageStore } from '../src/ui/stores/garageStore.js'
import { startPersistence, type Persistence, type SaveStorage } from '../src/ui/stores/persistence.js'
import { usePlayerStore } from '../src/ui/stores/playerStore.js'

const createStorage = (initial: Record<string, string> = {}) => {
  const values = new Map(Object.entries(initial))
  const storage: SaveStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value)
    },
  }
  return { storage, values }
}

const saveWith = (player: object, garage: object = {}, version = 1): Record<string, string> => ({
  [SAVE_KEY]: JSON.stringify({ version, player, garage }),
})

let active: Persistence[] = []
const start = (storage: SaveStorage): Persistence => {
  const persistence = startPersistence(storage)
  active.push(persistence)
  return persistence
}
const restartGame = (): void => {
  active.forEach((persistence) => persistence.stop())
  active = []
  usePlayerStore.setState(usePlayerStore.getInitialState(), true)
  useGarageStore.setState(useGarageStore.getInitialState(), true)
}

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  restartGame()
  vi.restoreAllMocks()
})

describe('save game', () => {
  it('keeps winnings and the selected car after a restart', () => {
    const { storage } = createStorage()
    start(storage)
    usePlayerStore.getState().addCash(5166)
    useGarageStore.getState().addCar('bolt_coupe')
    useGarageStore.getState().selectCar('bolt_coupe')

    restartGame()
    expect(usePlayerStore.getState().cash).toBe(6200)
    start(storage)

    expect(usePlayerStore.getState().cash).toBe(11366)
    expect(useGarageStore.getState().selectedCarId).toBe('bolt_coupe')
  })

  it('starts a new game with only the starter car, but leaves cars in older saves alone', () => {
    expect(useGarageStore.getState().ownedCarIds).toEqual(['starter_hatch'])
    const garage = { ownedCarIds: ['starter_hatch', 'bolt_coupe'], selectedCarId: 'bolt_coupe' }
    start(createStorage(saveWith({ cash: 6200 }, garage)).storage)
    expect(useGarageStore.getState()).toMatchObject(garage)
  })

  it('repairs bad fields without losing good ones', () => {
    const { storage } = createStorage(
      saveWith({ cash: 9000, wins: -3, losses: 'x' }, { ownedCarIds: ['ghost', 'toString'], selectedCarId: 'night_stallion' }),
    )
    start(storage)
    expect(usePlayerStore.getState()).toMatchObject({ cash: 9000, wins: 12, losses: 4 })
    expect(useGarageStore.getState()).toMatchObject({ ownedCarIds: ['starter_hatch'], selectedCarId: 'starter_hatch' })
  })

  it('keeps a copy of an unreadable save and carries on saving', () => {
    const { storage, values } = createStorage({ [SAVE_KEY]: '{broken' })
    start(storage)
    usePlayerStore.getState().addCash(100)
    expect(values.get(DAMAGED_SAVE_KEY)).toBe('{broken')
    expect(JSON.parse(values.get(SAVE_KEY) ?? '')).toMatchObject({ version: 1, player: { cash: 6300 } })
  })

  it('never overwrites a save from a newer version', () => {
    const initial = saveWith({ cash: 1 }, {}, 99)
    const { storage, values } = createStorage(initial)
    start(storage)
    usePlayerStore.getState().addCash(100)
    expect(values.get(SAVE_KEY)).toBe(initial[SAVE_KEY])
  })

  it('picks up progress saved by another tab before adding to it', () => {
    const { storage, values } = createStorage()
    const { reload } = start(storage)
    const otherTab = saveWith(
      { cash: 20000, reputation: 15, wins: 12, losses: 4 },
      { ownedCarIds: ['starter_hatch', 'bolt_coupe'], selectedCarId: 'bolt_coupe' },
    )
    values.set(SAVE_KEY, otherTab[SAVE_KEY] ?? '')
    const write = vi.spyOn(storage, 'setItem')
    reload()
    expect(write).not.toHaveBeenCalled()
    usePlayerStore.getState().addCash(500)
    expect(JSON.parse(values.get(SAVE_KEY) ?? '')).toMatchObject({ player: { cash: 20500 } })
  })

  it('stays playable when storage is full or blocked', () => {
    start({
      getItem: () => null,
      setItem: () => {
        throw new Error('quota')
      },
    })
    expect(() => usePlayerStore.getState().addCash(500)).not.toThrow()
    expect(usePlayerStore.getState().cash).toBe(6700)
  })
})
