import type { OpponentDefinition } from '../../data/opponents/opponents'

export const RankTag = ({ rank }: Pick<OpponentDefinition, 'rank'>) => (
  <span className={`rank-tag rank-tag--${rank.toLowerCase()}`}>{rank}</span>
)
