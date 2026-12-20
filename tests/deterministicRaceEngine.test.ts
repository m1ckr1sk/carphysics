import { describe, expect, it } from 'vitest';

import { sampleTracks } from '../src/data/tracks.js';
import { sampleUpgrades } from '../src/data/upgrades.js';
import { sampleVehicles } from '../src/data/vehicles.js';
import { DeterministicRaceEngine } from '../src/domain/race/deterministicRaceEngine.js';
import type { RaceSimulationInput } from '../src/domain/race/types.js';

function createInput(): RaceSimulationInput {
  return {
    vehicle: sampleVehicles.starter_hatch,
    track: sampleTracks.industrial_raceway_day,
    upgrades: [sampleUpgrades.ecu_stage_1, sampleUpgrades.drag_slicks],
    shiftEvents: [
      { timeSeconds: 2.5 },
      { timeSeconds: 4.9 },
      { timeSeconds: 7.2 },
      { timeSeconds: 9.5 },
    ],
    timeStepSeconds: 0.02,
  };
}

describe('DeterministicRaceEngine', () => {
  it('returns deterministic race results for identical inputs', () => {
    const engine = new DeterministicRaceEngine();
    const input = createInput();

    const firstRun = engine.simulateRace(input);
    const secondRun = engine.simulateRace(input);

    expect(secondRun).toEqual(firstRun);
    expect(firstRun.distanceMeters).toBeGreaterThanOrEqual(input.track.lengthMeters);
    expect(firstRun.elapsedTimeSeconds).toBeGreaterThan(0);
    expect(firstRun.shiftEvaluations).toHaveLength(input.shiftEvents.length);
  });
});
