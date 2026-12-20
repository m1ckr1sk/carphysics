import type { CarDefinition } from '../../data/cars/cars'
import type { OpponentDefinition } from '../../data/opponents/opponents'
import type { ScreenActionConfig, ScreenConfig } from '../../data/screens/screenConfig'
import type { TrackDefinition } from '../../data/tracks/tracks'

import { ActionButtons } from '../components/ActionButtons'
import { RankTag } from '../components/RankTag'
import { ScreenHeader } from '../components/ScreenHeader'
import { WorkshopShowcase } from '../components/Showcase'
import { SoundButton } from '../components/SoundButton'

interface HomeScreenProps {
  config: ScreenConfig
  selectedCar: CarDefinition
  selectedTrack: TrackDefinition
  rival: OpponentDefinition
  isLeagueChampion: boolean
  cash: number
  reputation: number
  wins: number
  losses: number
  onAction: (action: ScreenActionConfig) => void
}

export const HomeScreen = ({
  config,
  selectedCar,
  selectedTrack,
  rival,
  isLeagueChampion,
  cash,
  reputation,
  wins,
  losses,
  onAction,
}: HomeScreenProps) => (
  <section className="screen-layout">
    <div className="status-strip plate">
      <p className="readout">
        <small>Cash</small>
        <strong>${cash.toLocaleString()}</strong>
      </p>
      <p className="readout">
        <small>Won/Lost</small>
        <strong>
          {wins}/{losses}
        </strong>
      </p>
      <p className="readout">
        <small>Rep</small>
        <strong>{reputation}</strong>
      </p>
    </div>

    <ScreenHeader title={config.title} subtitle={config.subtitle} isLogo />
    <div className="sound-corner">
      <WorkshopShowcase car={selectedCar} />
      <SoundButton />
    </div>

    <article className="info-card plate">
      <h2>{isLeagueChampion ? 'League Champion' : 'Next Race'}</h2>
      <p>
        {rival.name}
        <RankTag rank={rival.rank} />
      </p>
      <small>At {selectedTrack.name}</small>
    </article>

    <ActionButtons actions={config.actions} onAction={onAction} />
  </section>
)
