import type { CarDefinition } from '../../data/cars/cars'
import type { ScreenActionConfig, ScreenConfig } from '../../data/screens/screenConfig'
import type { TrackDefinition } from '../../data/tracks/tracks'
import type { RaceStatus, RaceTelemetry } from '../../game/race/types'

import { RaceHudOverlay } from '../components/RaceHudOverlay'
import { RaceInfoBar } from '../components/RaceInfoBar'
import { RaceResultPanel } from '../components/RaceResultPanel'
import { RaceScene } from '../components/RaceScene'
import { ShiftCallout } from '../components/ShiftCallout'
import { StartLights } from '../components/StartLights'

interface RaceScreenProps {
  config: ScreenConfig
  selectedCar: CarDefinition
  selectedTrack: TrackDefinition
  raceStatus: RaceStatus
  telemetry: RaceTelemetry
  throttlePressed: boolean
  cashWon: number
  onAction: (action: ScreenActionConfig) => void
  onThrottleChange: (isPressed: boolean) => void
  onShift: () => void
  onNitrous: () => void
}

export const RaceScreen = ({
  config,
  selectedCar,
  selectedTrack,
  raceStatus,
  telemetry,
  throttlePressed,
  cashWon,
  onAction,
  onThrottleChange,
  onShift,
  onNitrous,
}: RaceScreenProps) => (
  <section className="race-screen" aria-label={selectedTrack.name}>
    <RaceInfoBar
      telemetry={telemetry}
      trackLengthMeters={selectedTrack.lengthMeters}
      actions={config.actions}
      onAction={onAction}
    />
    <div className="race-viewport">
      <RaceScene
        carId={selectedCar.id}
        telemetry={telemetry}
        status={raceStatus}
        throttlePressed={throttlePressed}
        trackLengthMeters={selectedTrack.lengthMeters}
      />
      {raceStatus === 'finished' ? (
        <RaceResultPanel telemetry={telemetry} cashWon={cashWon} />
      ) : (
        <>
          <StartLights status={raceStatus} telemetry={telemetry} />
          <ShiftCallout gear={telemetry.gear} rating={telemetry.lastShiftRating} />
        </>
      )}
    </div>
    <RaceHudOverlay
      telemetry={telemetry}
      raceStatus={raceStatus}
      controls={config.touchControls ?? []}
      throttlePressed={throttlePressed}
      onThrottleChange={onThrottleChange}
      onShift={onShift}
      onNitrous={onNitrous}
    />
  </section>
)
