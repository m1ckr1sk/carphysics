import type { CarDefinition } from '../../data/cars/cars'
import type { ScreenActionConfig, ScreenConfig } from '../../data/screens/screenConfig'
import type { TrackDefinition } from '../../data/tracks/tracks'

import { ActionButtons } from '../components/ActionButtons'
import { ScreenHeader } from '../components/ScreenHeader'
import { WorkshopShowcase } from '../components/Showcase'

interface HomeScreenProps {
  config: ScreenConfig
  selectedCar: CarDefinition
  selectedTrack: TrackDefinition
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
    <WorkshopShowcase car={selectedCar} />

    <article className="info-card plate">
      <h2>Next Race</h2>
      <p>{selectedTrack.name}</p>
      <small>{selectedTrack.locationLabel}</small>
    </article>

    <ActionButtons actions={config.actions} onAction={onAction} />
  </section>
)
