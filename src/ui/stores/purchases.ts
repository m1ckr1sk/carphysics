import { carCatalogById, type CarId } from '../../data/cars/cars.js'
import type { UpgradeCategory } from '../../data/upgrades/upgrades.js'
import { getNextUpgrade } from '../../game/upgrades/tuning.js'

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

export type UpgradeResult = 'fitted' | 'carNotOwned' | 'fullyUpgraded' | 'notEnoughCash'

/** Buys and fits the next stage for one car. Changes nothing if the sale fails. */
export const purchaseUpgrade = (carId: CarId, category: UpgradeCategory): UpgradeResult => {
  const garage = useGarageStore.getState()
  if (!garage.ownedCarIds.includes(carId)) return 'carNotOwned'
  const upgrade = getNextUpgrade(garage.upgradeLevels[carId] ?? {}, category)
  if (!upgrade) return 'fullyUpgraded'
  if (!usePlayerStore.getState().spendCash(upgrade.cost)) return 'notEnoughCash'
  garage.fitNextUpgrade(carId, category)
  return 'fitted'
}
