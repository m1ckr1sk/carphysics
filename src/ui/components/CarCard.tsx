import { useState } from 'react'

import type { CarDefinition } from '../../data/cars/cars'
import { formatCash } from '../format'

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
  const [isConfirming, setIsConfirming] = useState(false)
  const [justBought, setJustBought] = useState(false)
  const shortfall = car.basePrice - cash
  const canAfford = shortfall <= 0
  const portrait: PortraitState = isOwned ? 'owned' : canAfford ? 'forSale' : 'locked'

  const renderControls = () => {
    if (isOwned) {
      return (
        <button type="button" onClick={onSelect}>
          {isSelected ? 'Selected' : 'Use This Car'}
        </button>
      )
    }
    if (!canAfford) {
      return (
        <button type="button" disabled>
          Need {formatCash(shortfall)} more
        </button>
      )
    }
    if (!isConfirming) {
      return (
        <button type="button" className="button--buy" onClick={() => setIsConfirming(true)}>
          Buy {formatCash(car.basePrice)}
        </button>
      )
    }
    // The question takes the Buy button's place, so a double tap cannot confirm the sale.
    return (
      <div className="purchase-confirm" role="group" aria-label={`Confirm purchase of ${car.name}`}>
        <p>
          Spend {formatCash(car.basePrice)}? You will have {formatCash(-shortfall)} left.
        </p>
        <button type="button" autoFocus onClick={() => setIsConfirming(false)}>
          Cancel
        </button>
        <button
          type="button"
          className="button--buy"
          onClick={() => {
            setIsConfirming(false)
            setJustBought(true)
            onBuy()
          }}
        >
          Confirm
        </button>
      </div>
    )
  }

  return (
    <article className={`garage-car-card plate ${isSelected ? 'garage-car-card--selected' : ''}`}>
      <CarPortrait car={car} state={portrait} />
      <h2>{car.name}</h2>
      <p>{car.description}</p>
      <small>
        {car.horsepower} HP · {car.weightKg} kg · Tier {car.tier}
        {!isOwned && ` · ${formatCash(car.basePrice)}`}
      </small>
      <div className="garage-car-card__controls">{renderControls()}</div>
      <p className="garage-car-card__sold" role="status">
        {justBought && isOwned ? 'Sold! Your new car is on the lift.' : ''}
      </p>
    </article>
  )
}
