import type { TouchControlConfig } from '../../data/screens/screenConfig'
import { isRuntimeDebugVisible } from '../../game/race/debugLogger'
import type { RaceStatus, RaceTelemetry } from '../../game/race/types'

import { DebugTelemetry } from './DebugTelemetry'
import { RaceDashboard } from './RaceDashboard'
import { TouchControls } from './TouchControls'

interface RaceHudOverlayProps {
  telemetry: RaceTelemetry
  raceStatus: RaceStatus
  controls: readonly TouchControlConfig[]
  throttlePressed: boolean
  onThrottleChange: (isPressed: boolean) => void
  onShift: () => void
  onNitrous: () => void
}

export const RaceHudOverlay = ({
  telemetry,
  raceStatus,
  controls,
  throttlePressed,
  onThrottleChange,
  onShift,
  onNitrous,
}: RaceHudOverlayProps) => (
  <div className="race-hud">
    <RaceDashboard telemetry={telemetry} />
    <TouchControls
      controls={controls}
      raceStatus={raceStatus}
      throttlePressed={throttlePressed}
      nitrousCharge={telemetry.nitrousCharge}
      onThrottleChange={onThrottleChange}
      onShift={onShift}
      onNitrous={onNitrous}
    />
    {isRuntimeDebugVisible() && <DebugTelemetry />}
  </div>
)
