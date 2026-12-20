export const START_LIGHTS = ['red', 'amber', 'green'] as const
export type StartLight = (typeof START_LIGHTS)[number]

/** How long each light holds before green. */
export interface StartSequence {
  redMs: number
  amberMs: number
}

const RED_MS = 1500
export const AMBER_MIN_MS = 600
export const AMBER_MAX_MS = 2000

/**
 * Picks a new amber time for each race so green cannot be predicted.
 * The choice is made here, outside the engine: the same sequence and inputs always give the same race.
 */
export const createStartSequence = (random: () => number = Math.random): StartSequence => ({
  redMs: RED_MS,
  amberMs: Math.round(AMBER_MIN_MS + random() * (AMBER_MAX_MS - AMBER_MIN_MS)),
})
