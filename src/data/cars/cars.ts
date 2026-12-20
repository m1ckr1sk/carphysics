export type CarId = 'starter_hatch' | 'bolt_coupe' | 'night_stallion'

export interface CarDefinition {
  id: CarId
  name: string
  tier: number
  description: string
  horsepower: number
  weightKg: number
  launchGrip: number
  gears: number
  basePrice: number
}

/** Race figures that are the same for every factory car, as multipliers. Upgrades change them. */
export interface CarPerformance {
  dragMultiplier?: number
  nitrousMultiplier?: number
  shiftGainMultiplier?: number
}

export const carCatalogById: Record<CarId, CarDefinition> = {
  starter_hatch: {
    id: 'starter_hatch',
    name: 'Starter Hatch',
    tier: 1,
    description: 'Reliable front-wheel starter build with forgiving shifts.',
    horsepower: 148,
    weightKg: 1120,
    launchGrip: 0.91,
    gears: 5,
    basePrice: 0,
  },
  bolt_coupe: {
    id: 'bolt_coupe',
    name: 'Bolt Coupe',
    tier: 2,
    description: 'Lightweight street coupe built for quarter-mile consistency.',
    horsepower: 238,
    weightKg: 1265,
    launchGrip: 0.95,
    gears: 6,
    basePrice: 28000,
  },
  night_stallion: {
    id: 'night_stallion',
    name: 'Night Stallion',
    tier: 3,
    description: 'High-output RWD platform that rewards perfect shift timing.',
    horsepower: 396,
    weightKg: 1485,
    launchGrip: 0.89,
    gears: 6,
    basePrice: 76000,
  },
}

export const carCatalog: readonly CarDefinition[] = [
  carCatalogById.starter_hatch,
  carCatalogById.bolt_coupe,
  carCatalogById.night_stallion,
]

export const starterCarId: CarId = 'starter_hatch'
