import { carCatalogById, type CarId } from '../../data/cars/cars.js'

import { useGarageStore } from './garageStore.js'
import { usePlayerStore } from './playerStore.js'

export type PurchaseResult = 'bought' | 'alreadyOwned' | 'notEnoughCash'

/** Buys a car at its catalogue price and puts it on the lift. Changes nothing if the sale fails. */
export const purchaseCar = (carId: CarId): PurchaseResult => {
  const garage = useGarageStore.getState()
  if (garage.ownedCarIds.includes(carId)) return 'alreadyOwned'
  if (!usePlayerStore.getState().spendCash(carCatalogById[carId].basePrice)) return 'notEnoughCash'
  garage.addCar(carId)
  garage.selectCar(carId)
  return 'bought'
}
