import { opponentCatalog, RANKS, type OpponentDefinition, type Rank } from '../../data/opponents/opponents.js'

export type RungState = 'beaten' | 'open' | 'locked'

export interface Rung {
  opponent: OpponentDefinition
  state: RungState
}

/** What a first win over a rival earns: the next rival, or the title if they were the last. */
export type Promotion = { kind: 'unlocked'; opponent: OpponentDefinition } | { kind: 'title' }

/**
 * Rivals in catalogue order. Each one opens when every rival below them has been beaten.
 * A beaten rival stays beaten, even if a later version of the game adds someone below them.
 */
export const getLadder = (beatenIds: readonly string[]): readonly Rung[] => {
  const firstUnbeaten = opponentCatalog.findIndex(({ id }) => !beatenIds.includes(id))
  return opponentCatalog.map((opponent, index) => {
    if (beatenIds.includes(opponent.id)) return { opponent, state: 'beaten' }
    return { opponent, state: index === firstUnbeaten ? 'open' : 'locked' }
  })
}

export interface LadderRank {
  rank: Rank
  rungs: readonly Rung[]
  beatenCount: number
  isLocked: boolean
}

export const groupByRank = (ladder: readonly Rung[]): readonly LadderRank[] =>
  RANKS.map((rank) => {
    const rungs = ladder.filter(({ opponent }) => opponent.rank === rank)
    return {
      rank,
      rungs,
      beatenCount: rungs.filter(({ state }) => state === 'beaten').length,
      isLocked: rungs.every(({ state }) => state === 'locked'),
    }
  })

export const isChampion = (beatenIds: readonly string[]): boolean =>
  getLadder(beatenIds).every(({ state }) => state === 'beaten')

/** The rival to race: the player's pick if it is available, otherwise the next one up the ladder. */
export const getCurrentRival = (beatenIds: readonly string[], pickedId: string | null): OpponentDefinition => {
  const available = getLadder(beatenIds).filter(({ state }) => state !== 'locked')
  const picked = available.find(({ opponent }) => opponent.id === pickedId)
  const next = available.find(({ state }) => state === 'open')
  return (picked ?? next ?? available[available.length - 1])?.opponent ?? opponentCatalog[0]
}

export const getPromotion = (beatenIds: readonly string[], defeatedId: string): Promotion | null => {
  if (beatenIds.includes(defeatedId)) return null
  const next = opponentCatalog.find(({ id }) => id !== defeatedId && !beatenIds.includes(id))
  return next ? { kind: 'unlocked', opponent: next } : { kind: 'title' }
}
