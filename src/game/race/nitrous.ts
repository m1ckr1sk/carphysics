/** Share of a full bottle used by one burst. */
export const NITROUS_BURST_CHARGE = 0.2

/** Bottle level after one burst. Kept to whole hundredths, so five bursts always empty a full bottle exactly. */
export const afterBurst = (charge: number): number =>
  Math.max(0, Math.round((charge - NITROUS_BURST_CHARGE) * 100) / 100)

export const canBoost = (charge: number): boolean => charge >= NITROUS_BURST_CHARGE
