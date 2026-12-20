import { carCatalogById } from '../../data/cars/cars.js'
import type { OpponentDefinition } from '../../data/opponents/opponents.js'
import type { TrackDefinition } from '../../data/tracks/tracks.js'
import { simulateRun, type DriverProfile } from '../race/simulateRun.js'
import { tuneCar, type TunedCar } from '../upgrades/tuning.js'

/** Decides a rival's form for one race. All the chance in a race against them is here. */
export const drawForm = (
  { reactionMs, reactionSpreadMs, shiftRpm, nitrousBursts }: OpponentDefinition,
  random: () => number = Math.random,
): DriverProfile => ({
  reactionMs: Math.round(reactionMs + (random() * 2 - 1) * reactionSpreadMs),
  shiftRpm,
  nitrousBursts,
})

/** A rival's own car with their parts fitted. It does not depend on what the player drives. */
export const getRivalCar = ({ carId, upgrades }: OpponentDefinition): TunedCar =>
  tuneCar(carCatalogById[carId], upgrades)

/** Finish time on an average day, to show the player what they are up against. */
export const projectRivalMs = (opponent: OpponentDefinition, track: TrackDefinition): number | null =>
  simulateRun({ car: getRivalCar(opponent), track }, opponent).finishMs
