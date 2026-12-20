import type { UpgradeDefinition } from '../domain/race/types.js';

export const sampleUpgrades = {
  ecu_stage_1: {
    id: 'ecu_stage_1',
    name: 'ECU Stage 1',
    category: 'engine',
    cost: 900,
    modifiers: {
      torqueMultiplier: 1.06,
    },
  },
  drag_slicks: {
    id: 'drag_slicks',
    name: 'Drag Slicks',
    category: 'traction',
    cost: 1200,
    modifiers: {
      tractionMultiplier: 1.12,
    },
  },
  lightweight_panels: {
    id: 'lightweight_panels',
    name: 'Lightweight Panels',
    category: 'aerodynamics',
    cost: 1000,
    modifiers: {
      dragCoefficientMultiplier: 0.96,
    },
  },
  short_shifter: {
    id: 'short_shifter',
    name: 'Short Shifter',
    category: 'transmission',
    cost: 800,
    modifiers: {
      shiftTimeMultiplier: 0.88,
    },
  },
} satisfies Record<string, UpgradeDefinition>;
