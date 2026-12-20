import { useMemo } from 'react'

import { carCatalogById, type CarDefinition, type CarId } from '../../data/cars/cars'
import { getCarSpecs } from '../../data/cars/carSpecs'
import type { ScreenActionConfig, ScreenConfig } from '../../data/screens/screenConfig'
import type { TrackDefinition } from '../../data/tracks/tracks'
import type { UpgradeCategory } from '../../data/upgrades/upgrades'
import { projectRunMs } from '../../game/race/projectedRun'
import type { TunedCar } from '../../game/upgrades/tuning'

import { ActionButtons } from '../components/ActionButtons'
import { CarCard } from '../components/CarCard'
import { ScreenHeader } from '../components/ScreenHeader'
import { WorkshopShowcase } from '../components/Showcase'
import { SpecMeter } from '../components/SpecMeter'
import { NitrousBay } from '../components/NitrousBay'
import { UpgradeShop } from '../components/UpgradeShop'
import { formatCash, formatSeconds } from '../format'

interface GarageScreenProps {
  config: ScreenConfig
  cars: readonly CarDefinition[]
  cash: number
  selectedCar: TunedCar
  selectedTrack: TrackDefinition
  ownedCarIds: readonly CarId[]
  onSelectCar: (carId: CarId) => void
  onBuyCar: (carId: CarId) => void
  onBuyUpgrade: (category: UpgradeCategory) => void
  nitrousCharge: number
  onRefillNitrous: () => void
  onAction: (action: ScreenActionConfig) => void
}

export const GarageScreen = ({
  config,
  cars,
  cash,
  selectedCar,
  selectedTrack,
  ownedCarIds,
  onSelectCar,
  onBuyCar,
  onBuyUpgrade,
  nitrousCharge,
  onRefillNitrous,
  onAction,
}: GarageScreenProps) => {
  const factorySpecs = getCarSpecs(carCatalogById[selectedCar.id])
  const cleanRunMs = useMemo(
    () => projectRunMs({ car: selectedCar, track: selectedTrack }),
    [selectedCar, selectedTrack],
  )

  return (
    <section className="screen-layout">
      <ScreenHeader title={config.title} subtitle={config.subtitle} />

      <div className="garage-bay">
        <WorkshopShowcase car={selectedCar} />
        <div className="spec-panel plate">
          <h2>Specification</h2>
          {getCarSpecs(selectedCar).map((spec, index) => (
            <SpecMeter key={spec.label} {...spec} factoryLevel={factorySpecs[index].level} />
          ))}
          {cleanRunMs !== null && (
            <p className="spec-meter">
              <span>Clean run at {selectedTrack.name}</span>
              <strong>{formatSeconds(cleanRunMs)}s</strong>
            </p>
          )}
        </div>
      </div>

      <div className="garage-cash plate">
        <p className="readout">
          <small>Cash</small>
          <strong>{formatCash(cash)}</strong>
        </p>
      </div>

      <NitrousBay key={`nitrous-${selectedCar.id}`} car={selectedCar} charge={nitrousCharge} cash={cash} onRefill={onRefillNitrous} />

      <UpgradeShop key={selectedCar.id} car={selectedCar} cash={cash} onBuy={onBuyUpgrade} />

      <div className="garage-car-list">
        {cars.map((car) => (
          <CarCard
            key={car.id}
            car={car}
            cash={cash}
            isOwned={ownedCarIds.includes(car.id)}
            isSelected={selectedCar.id === car.id}
            onSelect={() => onSelectCar(car.id)}
            onBuy={() => onBuyCar(car.id)}
          />
        ))}
      </div>

      <ActionButtons actions={config.actions} onAction={onAction} />
    </section>
  )
}
