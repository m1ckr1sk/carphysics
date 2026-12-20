import type { OpponentDefinition } from '../../data/opponents/opponents'
import type { ScreenActionConfig, ScreenConfig } from '../../data/screens/screenConfig'
import type { TrackDefinition } from '../../data/tracks/tracks'
import type { Promotion } from '../../game/league/ladder'
import type { RaceOutcome } from '../../game/race/raceOutcome'
import { sampleRun, type SimulatedRun } from '../../game/race/simulateRun'
import type { RaceStatus, RaceTelemetry } from '../../game/race/types'
import type { TunedCar } from '../../game/upgrades/tuning'

import { RaceHudOverlay } from '../components/RaceHudOverlay'
import { RaceInfoBar } from '../components/RaceInfoBar'
import { RaceResultPanel } from '../components/RaceResultPanel'
import { RaceScene } from '../components/RaceScene'
import { SoundButton } from '../components/SoundButton'
import { ShiftCallout } from '../components/ShiftCallout'
import { StartLights } from '../components/StartLights'

interface RaceScreenProps {
  config: ScreenConfig
  selectedCar: TunedCar
  selectedTrack: TrackDefinition
  raceStatus: RaceStatus
  telemetry: RaceTelemetry
  throttlePressed: boolean
  opponent: OpponentDefinition
  opponentRun: SimulatedRun | null
  outcome: RaceOutcome | null
  promotion: Promotion | null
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
  opponent,
  opponentRun,
  outcome,
  promotion,
  onAction,
  onThrottleChange,
  onShift,
  onNitrous,
}: RaceScreenProps) => (
  <section className="race-screen" aria-label={selectedTrack.name}>
    <RaceInfoBar
      telemetry={telemetry}
      rivalMeters={opponentRun ? sampleRun(opponentRun, telemetry.elapsedMs).distanceMeters : 0}
      trackLengthMeters={selectedTrack.lengthMeters}
      actions={config.actions}
      onAction={onAction}
    />
    <div className="race-viewport sound-corner">
      <RaceScene
        carId={selectedCar.id}
        upgrades={selectedCar.upgradeLevels}
        telemetry={telemetry}
        status={raceStatus}
        throttlePressed={throttlePressed}
        trackId={selectedTrack.id}
        trackLengthMeters={selectedTrack.lengthMeters}
        rival={{ ...opponent, run: opponentRun }}
      />
      <SoundButton />
      {outcome ? (
        <RaceResultPanel telemetry={telemetry} outcome={outcome} opponentName={opponent.name} promotion={promotion} />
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
