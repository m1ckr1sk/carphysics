import { create } from 'zustand'

import { starterCarId, type CarId } from '../../data/cars/cars.js'
import type { UpgradeCategory } from '../../data/upgrades/upgrades.js'
import type { UpgradeLevels } from '../../game/upgrades/tuning.js'

interface GarageStoreState {
  ownedCarIds: readonly CarId[]
  selectedCarId: CarId
  /** Parts belong to the car they were fitted to. */
  upgradeLevels: Partial<Record<CarId, UpgradeLevels>>
  /** Nitrous left in each car's bottle, from 0 to 1. A car not listed has a full bottle. */
  nitrousCharge: Partial<Record<CarId, number>>
  selectCar: (carId: CarId) => void
  addCar: (carId: CarId) => void
  /** Fits the next stage. Payment is handled by the purchase. */
  fitNextUpgrade: (carId: CarId, category: UpgradeCategory) => void
  setNitrousCharge: (carId: CarId, charge: number) => void
}

export const useGarageStore = create<GarageStoreState>((set, get) => ({
  ownedCarIds: [starterCarId],
  selectedCarId: starterCarId,
  upgradeLevels: {},
  nitrousCharge: {},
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
  setNitrousCharge: (carId, charge) => {
    set(({ nitrousCharge }) => ({ nitrousCharge: { ...nitrousCharge, [carId]: Math.min(1, Math.max(0, charge)) } }))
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

export const getNitrousCharge = (state: Pick<GarageStoreState, 'nitrousCharge'>, carId: CarId): number =>
  state.nitrousCharge[carId] ?? 1
