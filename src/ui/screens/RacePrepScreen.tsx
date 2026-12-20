import { useMemo } from 'react'

import type { OpponentDefinition } from '../../data/opponents/opponents'
import type { ScreenActionConfig, ScreenConfig } from '../../data/screens/screenConfig'
import type { TrackDefinition } from '../../data/tracks/tracks'
import type { Rung } from '../../game/league/ladder'
import { projectRunMs } from '../../game/race/projectedRun'
import { createTelemetry } from '../../game/race/raceEngineBridge'
import type { TunedCar } from '../../game/upgrades/tuning'

import { ActionButtons } from '../components/ActionButtons'
import { RaceScene } from '../components/RaceScene'
import { RivalLadder } from '../components/RivalLadder'
import { ScreenHeader } from '../components/ScreenHeader'
import { formatSeconds } from '../format'

const PREVIEW_ART_HEIGHT = 170
const STAGED_TELEMETRY = createTelemetry()

interface RacePrepScreenProps {
  config: ScreenConfig
  selectedCar: TunedCar
  selectedTrack: TrackDefinition
  ladder: readonly Rung[]
  rival: OpponentDefinition
  onPickRival: (id: string) => void
  onAction: (action: ScreenActionConfig) => void
}

export const RacePrepScreen = ({
  config,
  selectedCar,
  selectedTrack,
  ladder,
  rival,
  onPickRival,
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
        subtitle={`${selectedTrack.name}, ${selectedTrack.lengthMeters}m`}
      />

      <div className="showcase showcase--compact">
        <RaceScene
          className="showcase__scene"
          artHeight={PREVIEW_ART_HEIGHT}
          carId={selectedCar.id}
          upgrades={selectedCar.upgradeLevels}
          telemetry={STAGED_TELEMETRY}
          status="idle"
          throttlePressed={false}
          trackLengthMeters={selectedTrack.lengthMeters}
          rival={{ livery: rival.livery, run: null }}
        />
      </div>

      <RivalLadder ladder={ladder} selectedId={rival.id} onPick={onPickRival} />

      <article className="info-card plate">
        <p>{selectedCar.name}</p>
        <small>{projectedMs === null ? '' : `Clean run ${formatSeconds(projectedMs)}s without nitrous`}</small>
      </article>

      <ActionButtons actions={config.actions} onAction={onAction} />
    </section>
  )
}
