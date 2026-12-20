import { useMemo } from 'react'

import type { OpponentDefinition } from '../../data/opponents/opponents'
import type { ScreenActionConfig, ScreenConfig } from '../../data/screens/screenConfig'
import type { TrackDefinition, TrackId } from '../../data/tracks/tracks'
import type { Rung } from '../../game/league/ladder'
import { getRivalCar, projectRivalMs } from '../../game/ai/opponent'
import { canBoost } from '../../game/race/nitrous'
import { projectRunMs } from '../../game/race/projectedRun'
import { createTelemetry } from '../../game/race/raceEngineBridge'
import { countStages, type TunedCar, type UpgradeLevels } from '../../game/upgrades/tuning'

import { ActionButtons } from '../components/ActionButtons'
import { RaceScene } from '../components/RaceScene'
import { TrackPicker } from '../components/TrackPicker'
import { RivalLadder } from '../components/RivalLadder'
import { ScreenHeader } from '../components/ScreenHeader'
import { formatSeconds } from '../format'

const PREVIEW_ART_HEIGHT = 170
const STAGED_TELEMETRY = createTelemetry()

const describeParts = (levels: UpgradeLevels): string => {
  const stages = countStages(levels)
  if (stages === 0) return 'Factory standard'
  return `${stages} upgrade${stages === 1 ? '' : 's'} fitted`
}

interface RacePrepScreenProps {
  config: ScreenConfig
  selectedCar: TunedCar
  selectedTrack: TrackDefinition
  ladder: readonly Rung[]
  rival: OpponentDefinition
  nitrousCharge: number
  onPickRival: (id: string) => void
  onPickTrack: (id: TrackId) => void
  onAction: (action: ScreenActionConfig) => void
}

export const RacePrepScreen = ({
  config,
  selectedCar,
  selectedTrack,
  ladder,
  rival,
  nitrousCharge,
  onPickRival,
  onPickTrack,
  onAction,
}: RacePrepScreenProps) => {
  const projectedMs = useMemo(
    () => projectRunMs({ car: selectedCar, track: selectedTrack }),
    [selectedCar, selectedTrack],
  )

  const rivalMs = useMemo(() => projectRivalMs(rival, selectedTrack), [rival, selectedTrack])

  return (
    <section className="screen-layout">
      <ScreenHeader
        title={config.title}
        subtitle={selectedTrack.locationLabel}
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
          trackId={selectedTrack.id}
          trackLengthMeters={selectedTrack.lengthMeters}
          rival={{ ...rival, run: null }}
        />
      </div>

      <TrackPicker track={selectedTrack} onPick={onPickTrack} />

      <RivalLadder ladder={ladder} selectedId={rival.id} onPick={onPickRival} />

      <div className="matchup">
        <article className="info-card plate">
          <h2>You</h2>
          <p>{selectedCar.name}</p>
          <small>{describeParts(selectedCar.upgradeLevels)}</small>
          <small>{projectedMs !== null && `Clean run ${formatSeconds(projectedMs)}s`}</small>
          <small>before nitrous</small>
          <small className={canBoost(nitrousCharge) ? '' : 'warning'}>
            Nitrous {Math.round(nitrousCharge * 100)}%{canBoost(nitrousCharge) ? '' : ': refill in garage'}
          </small>
        </article>
        <article className="info-card plate">
          <h2>{rival.name}</h2>
          <p>{getRivalCar(rival).name}</p>
          <small>{describeParts(rival.upgrades)}</small>
          <small>{rivalMs !== null && `Usually runs ${formatSeconds(rivalMs)}s`}</small>
        </article>
      </div>

      <ActionButtons actions={config.actions} onAction={onAction} />
    </section>
  )
}
