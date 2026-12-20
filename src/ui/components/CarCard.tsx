import { useState } from 'react'

import type { CarDefinition } from '../../data/cars/cars'
import { formatCash } from '../format'

import { PurchaseControl } from './PurchaseControl'
import { CarPortrait, type PortraitState } from './Showcase'

interface CarCardProps {
  car: CarDefinition
  cash: number
  isOwned: boolean
  isSelected: boolean
  onSelect: () => void
  onBuy: () => void
}

export const CarCard = ({ car, cash, isOwned, isSelected, onSelect, onBuy }: CarCardProps) => {
  const [justBought, setJustBought] = useState(false)
  const canAfford = cash >= car.basePrice
  const portrait: PortraitState = isOwned ? 'owned' : canAfford ? 'forSale' : 'locked'

  return (
    <article className={`garage-car-card plate ${isSelected ? 'garage-car-card--selected' : ''}`}>
      <CarPortrait car={car} state={portrait} />
      <h2>{car.name}</h2>
      <p>{car.description}</p>
      <small>
        {car.horsepower} HP · {car.weightKg} kg · Tier {car.tier}
        {!isOwned && ` · ${formatCash(car.basePrice)}`}
      </small>
      <div className="garage-car-card__controls">
        {isOwned ? (
          <button type="button" className="garage-button" onClick={onSelect}>
            {isSelected ? 'Selected' : 'Use This Car'}
          </button>
        ) : (
          <PurchaseControl
            verb="Buy"
            itemName={car.name}
            price={car.basePrice}
            cash={cash}
            onBuy={() => {
              setJustBought(true)
              onBuy()
            }}
          />
        )}
      </div>
      <p className="garage-car-card__sold" role="status">
        {justBought && isOwned ? 'Sold! Your new car is on the lift.' : ''}
      </p>
    </article>
  )
}
