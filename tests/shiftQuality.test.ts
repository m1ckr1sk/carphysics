import { describe, expect, it } from 'vitest';

import { gradeShiftQuality } from '../src/domain/race/calculations.js';

describe('shift quality grading', () => {
  it('grades shifts in each quality window', () => {
    const optimalRpm = 6200;
    const redlineRpm = 6900;

    expect(gradeShiftQuality(6160, optimalRpm, redlineRpm)).toBe('perfect');
    expect(gradeShiftQuality(6380, optimalRpm, redlineRpm)).toBe('good');
    expect(gradeShiftQuality(5700, optimalRpm, redlineRpm)).toBe('early');
    expect(gradeShiftQuality(6750, optimalRpm, redlineRpm)).toBe('late');
    expect(gradeShiftQuality(7190, optimalRpm, redlineRpm)).toBe('missed');
  });
});
