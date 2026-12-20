import type { RaceSimulationInput, RaceSimulationResult } from './types.js';

export interface RaceEngine {
  simulateRace(input: RaceSimulationInput): RaceSimulationResult;
}
