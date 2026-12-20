import type { RaceTelemetry } from '../game/race/types'

export const formatSeconds = (elapsedMs: number): string => (elapsedMs / 1000).toFixed(2)

/** A jumped start has no reaction time worth showing. */
export const formatReaction = ({
  reactionMs,
  jumpedStart,
}: Pick<RaceTelemetry, 'reactionMs' | 'jumpedStart'>): string => {
  if (jumpedStart) return 'Early'
  return reactionMs === null ? '--' : (reactionMs / 1000).toFixed(3)
}

export const formatCash = (amount: number): string => `$${amount.toLocaleString()}`
