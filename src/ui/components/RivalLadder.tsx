import { carCatalogById } from '../../data/cars/cars'
import { groupByRank, type LadderRank, type Rung, type RungState } from '../../game/league/ladder'

import { RankTag } from './RankTag'

const STATE_LABELS: Record<RungState, string> = { beaten: 'Beaten', open: 'Next', locked: 'Locked' }

interface RivalLadderProps {
  ladder: readonly Rung[]
  selectedId: string
  onPick: (id: string) => void
}

const describeProgress = ({ isLocked, beatenCount, rungs }: LadderRank): string =>
  isLocked ? 'Locked' : `${beatenCount} of ${rungs.length} beaten`

/** One rank is open at a time, so the whole league fits on a phone. */
export const RivalLadder = ({ ladder, selectedId, onPick }: RivalLadderProps) => (
  <section className="rival-ladder plate" aria-label="League ladder">
    <h2>League ladder: pick your rival</h2>
    {groupByRank(ladder).map((group) => (
      <details
        key={group.rank}
        name="league-ladder"
        className="ladder-rank"
        open={group.rungs.some(({ opponent }) => opponent.id === selectedId)}
      >
        <summary>
          <RankTag rank={group.rank} />
          <span>{describeProgress(group)}</span>
        </summary>
        <ol>
          {group.rungs.map(({ opponent, state }) => (
            <li key={opponent.id}>
              <button
                type="button"
                className={`rung rung--${state}`}
                disabled={state === 'locked'}
                aria-pressed={opponent.id === selectedId}
                onClick={() => onPick(opponent.id)}
              >
                <span className="rung__name">{opponent.name}</span>
                <span className="rung__prize">{opponent.payoutMultiplier}x cash</span>
                <span className="rung__car">{carCatalogById[opponent.carId].name}</span>
                <span className="rung__state">{STATE_LABELS[state]}</span>
              </button>
            </li>
          ))}
        </ol>
      </details>
    ))}
  </section>
)
