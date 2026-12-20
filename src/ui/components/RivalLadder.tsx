import type { Rung, RungState } from '../../game/league/ladder'

import { RankTag } from './RankTag'

const STATE_LABELS: Record<RungState, string> = { beaten: 'Beaten', open: 'Next', locked: 'Locked' }

interface RivalLadderProps {
  ladder: readonly Rung[]
  selectedId: string
  onPick: (id: string) => void
}

export const RivalLadder = ({ ladder, selectedId, onPick }: RivalLadderProps) => (
  <section className="rival-ladder plate" aria-label="League ladder">
    <h2>League ladder: pick your rival</h2>
    <ol>
      {ladder.map(({ opponent, state }) => (
        <li key={opponent.id}>
          <button
            type="button"
            className={`rung rung--${state}`}
            disabled={state === 'locked'}
            aria-pressed={opponent.id === selectedId}
            onClick={() => onPick(opponent.id)}
          >
            <RankTag rank={opponent.rank} />
            <span className="rung__name">{opponent.name}</span>
            <span className="rung__prize">{opponent.payoutMultiplier}x cash</span>
            <span className="rung__state">{STATE_LABELS[state]}</span>
          </button>
        </li>
      ))}
    </ol>
  </section>
)
