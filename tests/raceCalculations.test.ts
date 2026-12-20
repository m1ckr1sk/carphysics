import { describe, expect, it } from 'vitest';

import {
  calculateAppliedTractionForce,
  calculateTractionLimitForce,
  calculateWheelForceFromTorque,
  calculateWheelTorqueNm,
} from '../src/domain/race/calculations.js';

describe('race calculations', () => {
  it('calculates wheel torque from engine torque and gearing', () => {
    const wheelTorque = calculateWheelTorqueNm(320, 3.2, 4.1, 0.9);

    expect(wheelTorque).toBeCloseTo(3778.56, 5);
  });

  it('caps wheel force by available traction', () => {
    const wheelTorque = calculateWheelTorqueNm(460, 3.7, 4.3, 0.92);
    const requestedForce = calculateWheelForceFromTorque(wheelTorque, 0.31);
    const tractionLimit = calculateTractionLimitForce(1260, 1.02, 0.9);
    const appliedForce = calculateAppliedTractionForce(requestedForce, tractionLimit);

    expect(requestedForce).toBeGreaterThan(tractionLimit);
    expect(tractionLimit).toBeCloseTo(11347.0308, 5);
    expect(appliedForce).toBeCloseTo(tractionLimit, 5);
  });
});

