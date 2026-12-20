import { useState } from 'react'

import { UPGRADE_CATEGORIES, upgradeCatalog, type UpgradeCategory } from '../../data/upgrades/upgrades'
import { describeModifiers, getNextUpgrade, type TunedCar } from '../../game/upgrades/tuning'
import { drawUpgradeIcon } from '../art/instruments'

import { PixelCanvas } from './PixelCanvas'
import { PurchaseControl } from './PurchaseControl'

const ICON_ART_SIZE = 24

const CATEGORY_LABELS: Record<UpgradeCategory, string> = {
  engine: 'Engine',
  traction: 'Tyres',
  transmission: 'Transmission',
  nitrous: 'Nitrous',
  aerodynamics: 'Aero',
}

interface UpgradeShopProps {
  car: TunedCar
  cash: number
  onBuy: (category: UpgradeCategory) => void
}

export const UpgradeShop = ({ car, cash, onBuy }: UpgradeShopProps) => {
  const [lastFitted, setLastFitted] = useState('')

  const renderRow = (category: UpgradeCategory) => {
    const next = getNextUpgrade(car.upgradeLevels, category)
    const level = car.upgradeLevels[category] ?? 0
    const stages = upgradeCatalog[category]
    return (
      <li key={category} className="upgrade-row">
        <PixelCanvas
          className="upgrade-icon"
          artHeight={ICON_ART_SIZE}
          paint={(ctx) => drawUpgradeIcon(ctx, category)}
        />
        <div>
          <h3>
            {CATEGORY_LABELS[category]}
            <span className="upgrade-row__stages" role="img" aria-label={`${level} of ${stages.length} stages fitted`}>
              {stages.map(({ id }, index) => (
                <i key={id} className={index < level ? 'led led--gained' : 'led'} />
              ))}
            </span>
          </h3>
          <p>{next?.name ?? stages.at(-1)?.name}</p>
          <small>{next ? describeModifiers(next.modifiers) : 'All stages fitted'}</small>
        </div>
        <div className="upgrade-row__control">
          {next ? (
            <PurchaseControl
              key={next.id}
              verb="Fit"
              itemName={next.name}
              price={next.cost}
              cash={cash}
              onBuy={() => {
                setLastFitted(next.name)
                onBuy(category)
              }}
            />
          ) : (
            <button type="button" className="garage-button" disabled>
              Fully Built
            </button>
          )}
        </div>
      </li>
    )
  }

  return (
    <section className="upgrade-list plate" aria-label={`Upgrades for ${car.name}`}>
      <h2>{car.name} Upgrades</h2>
      <p className="upgrade-list__status" role="status">
        {lastFitted && `${lastFitted} fitted.`}
      </p>
      <ul>{UPGRADE_CATEGORIES.map(renderRow)}</ul>
    </section>
  )
}
