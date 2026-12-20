import type { TrackDefinition } from '../domain/race/types.js';

export const sampleTracks = {
  industrial_raceway_day: {
    id: 'industrial_raceway_day',
    name: 'Industrial Raceway (Day)',
    lengthMeters: 402,
    surfaceGrip: 1,
    airDensityKgPerM3: 1.225,
    windResistanceMultiplier: 1,
  },
  industrial_raceway_night: {
    id: 'industrial_raceway_night',
    name: 'Industrial Raceway (Night)',
    lengthMeters: 402,
    surfaceGrip: 0.98,
    airDensityKgPerM3: 1.24,
    windResistanceMultiplier: 1.01,
  },
} satisfies Record<string, TrackDefinition>;
