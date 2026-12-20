import { useState } from 'react'

import { getRefillCost } from '../../game/economy/nitrousRefill'
import type { TunedCar } from '../../game/upgrades/tuning'
import { drawUpgradeIcon } from '../art/instruments'

import { PixelCanvas } from './PixelCanvas'
import { PurchaseControl } from './PurchaseControl'

const ICON_ART_SIZE = 24
const SEGMENTS = 10

interface NitrousBayProps {
  car: TunedCar
  charge: number
  cash: number
  onRefill: () => void
}

/** The selected car's bottle, with a refill when it is not full. */
export const NitrousBay = ({ car, charge, cash, onRefill }: NitrousBayProps) => {
  const [justRefilled, setJustRefilled] = useState(false)
  const cost = getRefillCost(charge)
  const percent = Math.round(charge * 100)

  return (
    <section className="nitrous-bay plate" aria-label={`Nitrous bottle for ${car.name}`}>
      <PixelCanvas className="upgrade-icon" artHeight={ICON_ART_SIZE} paint={(ctx) => drawUpgradeIcon(ctx, 'nitrous')} />
      <div>
        <h2>Nitrous Bottle</h2>
        <p>
          <span role="status">{justRefilled && cost === 0 ? 'Refilled' : 'Gas left'}</span>
          <strong>{percent}%</strong>
        </p>
        <span className="led-bar led-bar--nitrous" aria-hidden="true">
          {Array.from({ length: SEGMENTS }, (_, index) => (
            <i key={index} className={charge * SEGMENTS >= index + 0.5 ? 'led led--lit' : 'led'} />
          ))}
        </span>
      </div>
      <div className="nitrous-bay__control">
        {cost === 0 ? (
          <button type="button" className="garage-button" disabled>
            Bottle Full
          </button>
        ) : (
          <PurchaseControl
            verb="Refill"
            itemName={`nitrous for ${car.name}`}
            price={cost}
            cash={cash}
            onBuy={() => {
              setJustRefilled(true)
              onRefill()
            }}
          />
        )}
      </div>
    </section>
  )
}
