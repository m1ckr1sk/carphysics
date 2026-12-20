/** RPM limits used to grade shifts. The gauge draws the same limits the engine scores. */
export const SHIFT_WINDOWS = {
  goodMinRpm: 6500,
  perfectMinRpm: 7600,
  perfectMaxRpm: 8400,
  goodMaxRpm: 8800,
} as const

export const MAX_RPM = 9000
