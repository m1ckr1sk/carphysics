import type { RaceSimulationResult } from '../../domain/race/types.js';

export interface RaceReward {
  credits: number;
  experience: number;
  reputation: number;
}

export interface ProgressionServiceContract {
  applyRaceResult(result: RaceSimulationResult, wonRace: boolean): RaceReward;
}

export function calculateRaceReward(
  result: RaceSimulationResult,
  wonRace: boolean,
): RaceReward {
  const placementMultiplier = wonRace ? 1 : 0.55;
  const paceFactor = Math.max(0.75, Math.min(1.35, 12 / result.elapsedTimeSeconds));

  return {
    credits: Math.round(500 * placementMultiplier * paceFactor),
    experience: Math.round(120 * placementMultiplier),
    reputation: Math.round(20 * placementMultiplier),
  };
}

export class ProgressionService implements ProgressionServiceContract {
  applyRaceResult(result: RaceSimulationResult, wonRace: boolean): RaceReward {
    return calculateRaceReward(result, wonRace);
  }
}
