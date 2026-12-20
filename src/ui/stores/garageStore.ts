import { create } from 'zustand'

import { starterCarId, type CarId } from '../../data/cars/cars.js'
import type { UpgradeCategory } from '../../data/upgrades/upgrades.js'
import type { UpgradeLevels } from '../../game/upgrades/tuning.js'

interface GarageStoreState {
  ownedCarIds: readonly CarId[]
  selectedCarId: CarId
  /** Parts belong to the car they were fitted to. */
  upgradeLevels: Partial<Record<CarId, UpgradeLevels>>
  selectCar: (carId: CarId) => void
  addCar: (carId: CarId) => void
  /** Fits the next stage. Payment is handled by the purchase. */
  fitNextUpgrade: (carId: CarId, category: UpgradeCategory) => void
}

export const useGarageStore = create<GarageStoreState>((set, get) => ({
  ownedCarIds: [starterCarId, 'bolt_coupe'],
  selectedCarId: starterCarId,
  upgradeLevels: {},
  selectCar: (carId) => {
    const isOwned = get().ownedCarIds.includes(carId)
    if (!isOwned) {
      return
    }

    set({ selectedCarId: carId })
  },
  addCar: (carId) => {
    const { ownedCarIds } = get()
    if (!ownedCarIds.includes(carId)) {
      set({ ownedCarIds: [...ownedCarIds, carId] })
    }
  },
  fitNextUpgrade: (carId, category) => {
    set(({ upgradeLevels }) => {
      const levels = upgradeLevels[carId] ?? {}
      return {
        upgradeLevels: { ...upgradeLevels, [carId]: { ...levels, [category]: (levels[category] ?? 0) + 1 } },
      }
    })
  },
}))
