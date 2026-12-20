import { create } from 'zustand'

import { starterCarId, type CarId } from '../../data/cars/cars.js'

interface GarageStoreState {
  ownedCarIds: readonly CarId[]
  selectedCarId: CarId
  selectCar: (carId: CarId) => void
  addCar: (carId: CarId) => void
}

export const useGarageStore = create<GarageStoreState>((set, get) => ({
  ownedCarIds: [starterCarId, 'bolt_coupe'],
  selectedCarId: starterCarId,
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
}))
