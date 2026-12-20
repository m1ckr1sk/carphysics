import type { CarDefinition, CarId } from '../../data/cars/cars'
import { getCarSpecs } from '../../data/cars/carSpecs'
import type { ScreenActionConfig, ScreenConfig } from '../../data/screens/screenConfig'
import type { UpgradeDefinition } from '../../data/upgrades/upgrades'

import { drawUpgradeIcon } from '../art/instruments'
import { ActionButtons } from '../components/ActionButtons'
import { CarCard } from '../components/CarCard'
import { PixelCanvas } from '../components/PixelCanvas'
import { ScreenHeader } from '../components/ScreenHeader'
import { WorkshopShowcase } from '../components/Showcase'
import { SpecMeter } from '../components/SpecMeter'
import { formatCash } from '../format'

const UPGRADE_ICON_SIZE = 24

interface GarageScreenProps {
  config: ScreenConfig
  cars: readonly CarDefinition[]
  cash: number
  selectedCarId: CarId
  ownedCarIds: readonly CarId[]
  upgrades: readonly UpgradeDefinition[]
  onSelectCar: (carId: CarId) => void
  onBuyCar: (carId: CarId) => void
  onAction: (action: ScreenActionConfig) => void
}

export const GarageScreen = ({
  config,
  cars,
  cash,
  selectedCarId,
  ownedCarIds,
  upgrades,
  onSelectCar,
  onBuyCar,
  onAction,
}: GarageScreenProps) => (
  <section className="screen-layout">
    <ScreenHeader
      title={config.title}
      subtitle={config.subtitle}
    />

    {cars
      .filter((car) => car.id === selectedCarId)
      .map((car) => (
        <div key={car.id} className="garage-bay">
          <WorkshopShowcase car={car} />
          <div className="spec-panel plate">
            <h2>Specification</h2>
            {getCarSpecs(car).map((spec) => (
              <SpecMeter key={spec.label} {...spec} />
            ))}
          </div>
        </div>
      ))}

    <div className="garage-cash plate">
      <p className="readout">
        <small>Cash</small>
        <strong>{formatCash(cash)}</strong>
      </p>
    </div>

    <div className="garage-car-list">
      {cars.map((car) => (
        <CarCard
          key={car.id}
          car={car}
          cash={cash}
          isOwned={ownedCarIds.includes(car.id)}
          isSelected={selectedCarId === car.id}
          onSelect={() => onSelectCar(car.id)}
          onBuy={() => onBuyCar(car.id)}
        />
      ))}
    </div>

    <section className="upgrade-list plate" aria-label="Parts catalogue">
      <h2>Parts Catalogue: fitting not open yet</h2>
      <ul>
        {upgrades.map((upgrade) => (
          <li key={upgrade.id}>
            <PixelCanvas
              className="upgrade-icon"
              artHeight={UPGRADE_ICON_SIZE}
              paint={(ctx) => drawUpgradeIcon(ctx, upgrade.category)}
            />
            <span>
              {upgrade.name}
              <small>
                {upgrade.category} · Stage {upgrade.stage}
              </small>
            </span>
            <strong>${upgrade.cost.toLocaleString()}</strong>
          </li>
        ))}
      </ul>
    </section>

    <ActionButtons actions={config.actions} onAction={onAction} />
  </section>
)
