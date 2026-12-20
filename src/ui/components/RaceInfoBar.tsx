import type { ScreenActionConfig } from '../../data/screens/screenConfig'
import type { RaceTelemetry } from '../../game/race/types'
import { formatReaction, formatSeconds } from '../format'

import { ActionButtons } from './ActionButtons'

interface RaceInfoBarProps {
  telemetry: RaceTelemetry
  trackLengthMeters: number
  actions: readonly ScreenActionConfig[]
  onAction: (action: ScreenActionConfig) => void
}

export const RaceInfoBar = ({ telemetry, trackLengthMeters, actions, onAction }: RaceInfoBarProps) => {
  const progress = Math.min(100, (telemetry.distanceMeters / trackLengthMeters) * 100)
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
      </div>
    </div>
  )
}
