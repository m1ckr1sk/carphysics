import type { CarDefinition, CarPerformance } from '../../data/cars/cars.js'
import {
  UPGRADE_CATEGORIES,
  upgradeCatalog,
  type UpgradeCategory,
  type UpgradeDefinition,
  type UpgradeLevels,
  type UpgradeModifiers,
} from '../../data/upgrades/upgrades.js'

export type { UpgradeLevels }

export interface TunedCar extends CarDefinition, Required<CarPerformance> {
  upgradeLevels: UpgradeLevels
}

export const getNextUpgrade = (levels: UpgradeLevels, category: UpgradeCategory): UpgradeDefinition | null =>
  upgradeCatalog[category][levels[category] ?? 0] ?? null

export const countStages = (levels: UpgradeLevels): number =>
  Object.values(levels).reduce((total, level) => total + level, 0)

const getFittedUpgrades = (levels: UpgradeLevels): readonly UpgradeDefinition[] =>
  UPGRADE_CATEGORIES.flatMap((category) => upgradeCatalog[category].slice(0, levels[category] ?? 0))

/** Works out the car as raced. The factory definition is never changed. */
export const tuneCar = (car: CarDefinition, levels: UpgradeLevels = {}): TunedCar => {
  const fitted = getFittedUpgrades(levels)
  const combine = (stat: keyof UpgradeModifiers): number =>
    fitted.reduce((total, { modifiers }) => total * (modifiers[stat] ?? 1), 1)
  return {
    ...car,
    horsepower: Math.round(car.horsepower * combine('horsepower')),
    weightKg: Math.round(car.weightKg * combine('weightKg')),
    launchGrip: car.launchGrip * combine('launchGrip'),
    dragMultiplier: combine('dragMultiplier'),
    nitrousMultiplier: combine('nitrousMultiplier'),
    shiftGainMultiplier: combine('shiftGainMultiplier'),
    upgradeLevels: levels,
  }
}

const STAT_LABELS: Record<keyof UpgradeModifiers, string> = {
  horsepower: 'power',
  launchGrip: 'grip',
  weightKg: 'weight',
  dragMultiplier: 'drag',
  nitrousMultiplier: 'nitrous boost',
  shiftGainMultiplier: 'clean shift boost',
}

/** For example "+8% power". Built from the figures the race uses, so the two cannot disagree. */
export const describeModifiers = (modifiers: UpgradeModifiers): string =>
  (Object.keys(STAT_LABELS) as (keyof UpgradeModifiers)[])
    .filter((stat) => modifiers[stat] !== undefined)
    .map((stat) => {
      const percent = Math.round(((modifiers[stat] ?? 1) - 1) * 100)
      return `${percent > 0 ? '+' : ''}${percent}% ${STAT_LABELS[stat]}`
    })
    .join(', ')
