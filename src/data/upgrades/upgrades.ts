import type { CarId } from '../cars/cars'

export type UpgradeCategory =
  | 'engine'
  | 'traction'
  | 'aerodynamics'
  | 'transmission'
  | 'nitrous'

export interface UpgradeDefinition {
  id: string
  name: string
  category: UpgradeCategory
  stage: number
  cost: number
  compatibleCars: readonly CarId[]
}

export const upgradeCatalog: readonly UpgradeDefinition[] = [
  {
    id: 'engine_stage_1',
    name: 'ECU Remap (Stage 1)',
    category: 'engine',
    stage: 1,
    cost: 1800,
    compatibleCars: ['starter_hatch', 'bolt_coupe'],
  },
  {
    id: 'traction_stage_1',
    name: 'Street Drag Tyres',
    category: 'traction',
    stage: 1,
    cost: 1400,
    compatibleCars: ['starter_hatch', 'bolt_coupe', 'night_stallion'],
  },
  {
    id: 'transmission_stage_1',
    name: 'Short-Throw Shifter',
    category: 'transmission',
    stage: 1,
    cost: 2200,
    compatibleCars: ['bolt_coupe', 'night_stallion'],
  },
]
