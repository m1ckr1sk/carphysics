import { useEffect, useState } from 'react'

import { SHIFT_WINDOWS } from '../../game/race/shiftWindows'
import type { RaceTelemetry, ShiftRating } from '../../game/race/types'
import { formatReaction, formatSeconds } from '../format'
import { useReducedMotion } from '../hooks'

const COUNT_DURATION_MS = 900
const SLOW_REACTION_MS = 500

interface RaceResultPanelProps {
  telemetry: RaceTelemetry
  cashWon: number
}

/** Runs from 0 to 1 so every figure on the board counts up together. */
const useCountUp = (): number => {
  const reducedMotion = useReducedMotion()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (reducedMotion) return undefined
    const startedAt = performance.now()
    let handle = requestAnimationFrame(function step(now) {
      const next = Math.min(1, Math.max(0, (now - startedAt) / COUNT_DURATION_MS))
      setProgress(next)
      if (next < 1) handle = requestAnimationFrame(step)
    })
    return () => {
      cancelAnimationFrame(handle)
    }
  }, [reducedMotion])

  return reducedMotion ? 1 : progress
}

const perfectWindow = `${SHIFT_WINDOWS.perfectMinRpm}-${SHIFT_WINDOWS.perfectMaxRpm} RPM`

const shiftAdvice: Record<ShiftRating, string> = {
  none: 'You never left first gear. Shift when the lights turn green.',
  early: `Last shift was early. Wait for green: ${perfectWindow}.`,
  late: `Last shift was late. Shift in the green: ${perfectWindow}.`,
  good: `Close. Hit the green for a perfect shift: ${perfectWindow}.`,
  perfect: 'Last shift was perfect. Now do it in every gear.',
}

const getAdvice = ({ reactionMs, jumpedStart, lastShiftRating }: RaceTelemetry): string => {
  if (jumpedStart) return 'You jumped the lights and spun the wheels. Wait for green to keep your grip.'
  return reactionMs !== null && reactionMs > SLOW_REACTION_MS && lastShiftRating === 'perfect'
    ? 'Clean shift. Get on the throttle sooner to cut your time.'
    : shiftAdvice[lastShiftRating]
}

export const RaceResultPanel = ({ telemetry, cashWon }: RaceResultPanelProps) => {
  const count = useCountUp()
  const stats = [
    { label: 'Race Time', value: `${formatSeconds(telemetry.elapsedMs * count)} sec` },
    {
      label: 'Reaction',
      value:
        telemetry.reactionMs === null || telemetry.jumpedStart
          ? formatReaction(telemetry)
          : `${formatReaction({ ...telemetry, reactionMs: telemetry.reactionMs * count })} sec`,
    },
    { label: 'Finish Speed', value: `${Math.round(telemetry.speedKph * count)} km/h` },
    { label: 'Last Shift', value: telemetry.lastShiftRating },
  ]

  return (
    <div className="race-result-panel plate">
      <h2>Run Complete</h2>
      <dl>
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
        <div className="race-result-panel__cash">
          <dt>Cash Won</dt>
          <dd>${Math.round(cashWon * count).toLocaleString()}</dd>
        </div>
      </dl>
      <p>{getAdvice(telemetry)}</p>
    </div>
  )
}
