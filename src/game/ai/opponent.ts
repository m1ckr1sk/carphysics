import type { OpponentDefinition } from '../../data/opponents/opponents.js'
import type { DriverProfile } from '../race/simulateRun.js'

/** Decides a rival's form for one race. All the chance in a race against them is here. */
export const drawForm = (
  { reactionMs, reactionSpreadMs, shiftRpm, nitrousBursts }: OpponentDefinition,
  random: () => number = Math.random,
): DriverProfile => ({
  reactionMs: Math.round(reactionMs + (random() * 2 - 1) * reactionSpreadMs),
  shiftRpm,
  nitrousBursts,
})
