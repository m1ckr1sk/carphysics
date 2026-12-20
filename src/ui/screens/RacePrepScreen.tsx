import { useMemo } from 'react'

import type { CarDefinition } from '../../data/cars/cars'
import type { ScreenActionConfig, ScreenConfig } from '../../data/screens/screenConfig'
import type { TrackDefinition } from '../../data/tracks/tracks'
import { projectRunMs } from '../../game/race/projectedRun'
import { createTelemetry } from '../../game/race/raceEngineBridge'

import { ActionButtons } from '../components/ActionButtons'
import { RaceScene } from '../components/RaceScene'
import { ScreenHeader } from '../components/ScreenHeader'
import { formatSeconds } from '../format'

const PREVIEW_ART_HEIGHT = 170
const STAGED_TELEMETRY = createTelemetry()

interface RacePrepScreenProps {
  config: ScreenConfig
  selectedCar: CarDefinition
  selectedTrack: TrackDefinition
  onAction: (action: ScreenActionConfig) => void
}

export const RacePrepScreen = ({
  config,
  selectedCar,
  selectedTrack,
  onAction,
}: RacePrepScreenProps) => {
  const projectedMs = useMemo(
    () => projectRunMs({ car: selectedCar, track: selectedTrack }),
    [selectedCar, selectedTrack],
  )

  return (
    <section className="screen-layout">
      <ScreenHeader
        title={config.title}
        subtitle={config.subtitle}
      />

      <div className="showcase">
        <RaceScene
          className="showcase__scene"
          artHeight={PREVIEW_ART_HEIGHT}
          carId={selectedCar.id}
          telemetry={STAGED_TELEMETRY}
          status="idle"
          throttlePressed={false}
          trackLengthMeters={selectedTrack.lengthMeters}
        />
      </div>

      <div className="info-card-grid">
        <article className="info-card plate">
          <h2>Selected Car</h2>
          <p>{selectedCar.name}</p>
          <small>
            Tier {selectedCar.tier} · {selectedCar.gears} speed gearbox
          </small>
        </article>

        <article className="info-card plate">
          <h2>Track Setup</h2>
          <p>{selectedTrack.name}</p>
          <small>{selectedTrack.lengthMeters}m sprint</small>
        </article>

        <article className="info-card plate">
          <h2>Projected ET</h2>
          <p>{projectedMs === null ? '--' : `${formatSeconds(projectedMs)}s`}</p>
          <small>Perfect shifts, no nitrous</small>
        </article>
      </div>

      <ActionButtons actions={config.actions} onAction={onAction} />
    </section>
  )
}
