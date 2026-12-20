import { useState } from 'react'

import { formatCash } from '../format'

interface PurchaseControlProps {
  /** What the button says before the price, such as "Buy" or "Fit". */
  verb: string
  itemName: string
  price: number
  cash: number
  onBuy: () => void
}

/** A price button that asks before spending, or shows how much more cash is needed. */
export const PurchaseControl = ({ verb, itemName, price, cash, onBuy }: PurchaseControlProps) => {
  const [isConfirming, setIsConfirming] = useState(false)
  const cashLeft = cash - price

  if (cashLeft < 0) {
    return (
      <button type="button" className="garage-button" disabled>
        Need {formatCash(-cashLeft)} more
      </button>
    )
  }
  if (!isConfirming) {
    return (
      <button
        type="button"
        className="garage-button button--buy"
        aria-label={`${verb} ${itemName} for ${formatCash(price)}`}
        onClick={() => setIsConfirming(true)}
      >
        {verb} {formatCash(price)}
      </button>
    )
  }
  // The question takes the Buy button's place, so a double tap cannot confirm the sale.
  return (
    <div className="purchase-confirm" role="group" aria-label={`Confirm purchase of ${itemName}`}>
      <p>
        Spend {formatCash(price)}? You will have {formatCash(cashLeft)} left.
      </p>
      <button type="button" className="garage-button" autoFocus onClick={() => setIsConfirming(false)}>
        Cancel
      </button>
      <button
        type="button"
        className="garage-button button--buy"
        onClick={() => {
          setIsConfirming(false)
          onBuy()
        }}
      >
        Confirm
      </button>
    </div>
  )
}
