import { NITROUS_BURST_CHARGE } from '../race/nitrous.js'

/** Cash to refill enough gas for one burst. */
export const PRICE_PER_BURST = 250

/** Cost to fill a bottle to the top, rounded to whole dollars. */
export const getRefillCost = (charge: number): number =>
  Math.round(((1 - Math.min(1, Math.max(0, charge))) / NITROUS_BURST_CHARGE) * PRICE_PER_BURST)
