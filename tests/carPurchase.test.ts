import { afterEach, describe, expect, it } from 'vitest'

import { carCatalogById } from '../src/data/cars/cars.js'
import { useGarageStore } from '../src/ui/stores/garageStore.js'
import { startPersistence } from '../src/ui/stores/persistence.js'
import { usePlayerStore } from '../src/ui/stores/playerStore.js'
import { purchaseCar } from '../src/ui/stores/purchases.js'

const PRICE = carCatalogById.night_stallion.basePrice

const resetStores = (): void => {
  usePlayerStore.setState(usePlayerStore.getInitialState(), true)
  useGarageStore.setState(useGarageStore.getInitialState(), true)
}
afterEach(resetStores)

describe('buying a car', () => {
  it('takes the price, adds the car and selects it, even with exact cash', () => {
    usePlayerStore.setState({ cash: PRICE })
    expect(purchaseCar('night_stallion')).toBe('bought')
    expect(usePlayerStore.getState().cash).toBe(0)
    expect(useGarageStore.getState().ownedCarIds).toContain('night_stallion')
    expect(useGarageStore.getState().selectedCarId).toBe('night_stallion')
  })

  it('changes nothing when the player is one dollar short', () => {
    usePlayerStore.setState({ cash: PRICE - 1 })
    expect(purchaseCar('night_stallion')).toBe('notEnoughCash')
    expect(usePlayerStore.getState().cash).toBe(PRICE - 1)
    expect(useGarageStore.getState()).toMatchObject({
      ownedCarIds: ['starter_hatch', 'bolt_coupe'],
      selectedCarId: 'starter_hatch',
    })
  })

  it('never charges twice for the same car', () => {
    usePlayerStore.setState({ cash: PRICE * 2 })
    purchaseCar('night_stallion')
    expect(purchaseCar('night_stallion')).toBe('alreadyOwned')
    expect(usePlayerStore.getState().cash).toBe(PRICE)
    expect(useGarageStore.getState().ownedCarIds.filter((id) => id === 'night_stallion')).toHaveLength(1)
  })

  it('is still owned after a restart', () => {
    const values = new Map<string, string>()
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
    }
    const first = startPersistence(storage)
    usePlayerStore.setState({ cash: PRICE + 250 })
    purchaseCar('night_stallion')
    first.stop()
    resetStores()

    startPersistence(storage).stop()
    expect(usePlayerStore.getState().cash).toBe(250)
    expect(useGarageStore.getState().selectedCarId).toBe('night_stallion')
  })
})
