import { carCatalogById, type CarId } from '../../data/cars/cars.js'
import type { UpgradeCategory } from '../../data/upgrades/upgrades.js'
import { getRefillCost } from '../../game/economy/nitrousRefill.js'
import { getNextUpgrade } from '../../game/upgrades/tuning.js'

import { getNitrousCharge, useGarageStore } from './garageStore.js'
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

export type RefillResult = 'refilled' | 'carNotOwned' | 'alreadyFull' | 'notEnoughCash'

/** Fills one car's nitrous bottle to the top. Changes nothing if the sale fails. */
export const refillNitrous = (carId: CarId): RefillResult => {
  const garage = useGarageStore.getState()
  if (!garage.ownedCarIds.includes(carId)) return 'carNotOwned'
  const cost = getRefillCost(getNitrousCharge(garage, carId))
  if (cost === 0) return 'alreadyFull'
  if (!usePlayerStore.getState().spendCash(cost)) return 'notEnoughCash'
  garage.setNitrousCharge(carId, 1)
  return 'refilled'
}
