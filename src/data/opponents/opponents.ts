/** Paint for a rival's car, so it never matches the player's. Highlight to deep shadow. */
export interface Livery {
  id: string
  paint: readonly [string, string, string, string, string]
  stripe: string
}

export interface OpponentDefinition {
  id: string
  name: string
  rank: 'Rookie' | 'Club' | 'Pro' | 'Champion'
  /** Average time from green to throttle. */
  reactionMs: number
  /** Reaction varies by up to this much either way between races. */
  reactionSpreadMs: number
  shiftRpm: number
  nitrousBursts: number
  /** Winner's cash, as a multiple of the basic purse. */
  payoutMultiplier: number
  /** Reputation earned for each win. */
  reputation: number
  livery: Livery
}

/**
 * The league ladder, easiest first. Beating a rival unlocks the next.
 * Rivals race the same model as the player, so skill decides the result.
 */
export const opponentCatalog: readonly [OpponentDefinition, ...OpponentDefinition[]] = [
  {
    id: 'sparks_malone',
    name: 'Sparks Malone',
    rank: 'Rookie',
    reactionMs: 750,
    reactionSpreadMs: 150,
    shiftRpm: 6700,
    nitrousBursts: 0,
    payoutMultiplier: 1,
    reputation: 5,
    livery: { id: 'rust', paint: ['#f3d3a2', '#c99a5e', '#9a6b3c', '#6b4628', '#3f2a1c'], stripe: '#42464a' },
  },
  {
    id: 'greta_volt',
    name: 'Greta Volt',
    rank: 'Club',
    reactionMs: 500,
    reactionSpreadMs: 120,
    shiftRpm: 7700,
    nitrousBursts: 1,
    payoutMultiplier: 1.5,
    reputation: 10,
    livery: { id: 'hazard', paint: ['#fff3b0', '#f5d94f', '#d9ae1f', '#97740f', '#57430f'], stripe: '#1b1d20' },
  },
  {
    id: 'iron_tanaka',
    name: 'Iron Tanaka',
    rank: 'Pro',
    reactionMs: 380,
    reactionSpreadMs: 80,
    shiftRpm: 7700,
    nitrousBursts: 3,
    payoutMultiplier: 2,
    reputation: 20,
    livery: { id: 'viridian', paint: ['#c8f5cf', '#62c27a', '#2f8a52', '#1f5c3b', '#123826'], stripe: '#e3e8ec' },
  },
  {
    id: 'duchess_krane',
    name: 'Duchess Krane',
    rank: 'Champion',
    reactionMs: 300,
    reactionSpreadMs: 50,
    shiftRpm: 7650,
    nitrousBursts: 4,
    payoutMultiplier: 3,
    reputation: 40,
    livery: { id: 'bone', paint: ['#ffffff', '#e3e8ec', '#b4bcc4', '#7a838c', '#474e55'], stripe: '#d83a3a' },
  },
]
