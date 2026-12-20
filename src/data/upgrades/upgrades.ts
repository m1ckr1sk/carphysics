export const UPGRADE_CATEGORIES = ['engine', 'traction', 'transmission', 'nitrous', 'aerodynamics'] as const
export type UpgradeCategory = (typeof UPGRADE_CATEGORIES)[number]

/** Stages fitted in each area. A missing area is still factory standard. */
export type UpgradeLevels = Partial<Record<UpgradeCategory, number>>

/** Multipliers on the factory figures. 1.08 means 8% more, 0.94 means 6% less. */
export interface UpgradeModifiers {
  horsepower?: number
  launchGrip?: number
  weightKg?: number
  dragMultiplier?: number
  nitrousMultiplier?: number
  shiftGainMultiplier?: number
}

export interface UpgradeDefinition {
  id: string
  name: string
  cost: number
  modifiers: UpgradeModifiers
}

/**
 * Parts for each area of the car, in fitting order. Every stage adds to the ones before it.
 * Parts fit every car. To add a stage, add it to the end of its list.
 */
export const upgradeCatalog: Record<UpgradeCategory, readonly UpgradeDefinition[]> = {
  engine: [
    { id: 'engine_stage_1', name: 'ECU Remap', cost: 1800, modifiers: { horsepower: 1.06 } },
    { id: 'engine_stage_2', name: 'Ram Air Intake', cost: 5200, modifiers: { horsepower: 1.07 } },
    { id: 'engine_stage_3', name: 'Big Turbo', cost: 12000, modifiers: { horsepower: 1.08 } },
  ],
  traction: [
    { id: 'traction_stage_1', name: 'Street Drag Tyres', cost: 1400, modifiers: { launchGrip: 1.03 } },
    { id: 'traction_stage_2', name: 'Soft Compound Tyres', cost: 4200, modifiers: { launchGrip: 1.04 } },
    { id: 'traction_stage_3', name: 'Full Slicks', cost: 9500, modifiers: { launchGrip: 1.05 } },
  ],
  transmission: [
    { id: 'transmission_stage_1', name: 'Short-Throw Shifter', cost: 2200, modifiers: { shiftGainMultiplier: 1.15 } },
    { id: 'transmission_stage_2', name: 'Race Clutch', cost: 4800, modifiers: { shiftGainMultiplier: 1.16 } },
    { id: 'transmission_stage_3', name: 'Dog Box', cost: 10500, modifiers: { shiftGainMultiplier: 1.18 } },
  ],
  nitrous: [
    { id: 'nitrous_stage_1', name: 'High-Flow Jets', cost: 1600, modifiers: { nitrousMultiplier: 1.15 } },
    { id: 'nitrous_stage_2', name: 'Direct Port Kit', cost: 4600, modifiers: { nitrousMultiplier: 1.18 } },
    { id: 'nitrous_stage_3', name: 'Twin Bottles', cost: 10000, modifiers: { nitrousMultiplier: 1.2 } },
  ],
  aerodynamics: [
    { id: 'aero_stage_1', name: 'Front Splitter', cost: 1500, modifiers: { dragMultiplier: 0.94 } },
    { id: 'aero_stage_2', name: 'Lightweight Panels', cost: 4400, modifiers: { dragMultiplier: 0.95, weightKg: 0.97 } },
    { id: 'aero_stage_3', name: 'Drag Wing', cost: 9800, modifiers: { dragMultiplier: 0.88 } },
  ],
}
