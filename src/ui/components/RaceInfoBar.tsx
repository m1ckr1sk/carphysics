import type { ScreenActionConfig } from '../../data/screens/screenConfig'
import type { RaceTelemetry } from '../../game/race/types'
import { formatReaction, formatSeconds } from '../format'

import { ActionButtons } from './ActionButtons'

interface RaceInfoBarProps {
  telemetry: RaceTelemetry
  rivalMeters: number
  trackLengthMeters: number
  actions: readonly ScreenActionConfig[]
  onAction: (action: ScreenActionConfig) => void
}

export const RaceInfoBar = ({ telemetry, rivalMeters, trackLengthMeters, actions, onAction }: RaceInfoBarProps) => {
  const toPercent = (meters: number): number => Math.min(100, (meters / trackLengthMeters) * 100)
  const progress = toPercent(telemetry.distanceMeters)
  return (
    <div className="race-info plate">
      <p className="readout">
        <small>Time</small>
        <strong>{formatSeconds(telemetry.elapsedMs)}</strong>
      </p>
      <p className="readout">
        <small>Reaction</small>
        <strong>{formatReaction(telemetry)}</strong>
      </p>
      <ActionButtons actions={actions} onAction={onAction} />
      <div
        className="progress-meter"
        role="progressbar"
        aria-label="Race progress"
        aria-valuenow={Math.round(progress)}
      >
        <i style={{ width: `${progress}%` }} />
        <b className="progress-meter__rival" style={{ left: `${toPercent(rivalMeters)}%` }} />
      </div>
    </div>
  )
}
