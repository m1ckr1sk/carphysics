import { useState } from 'react'

import type { CarDefinition } from '../../data/cars/cars'
import type { TunedCar } from '../../game/upgrades/tuning'
import { CAR_GROUND_Y, CAR_HEIGHT, CAR_WIDTH, drawCar } from '../art/carSprite'
import { createWorkshopScene } from '../art/workshopScene'
import { useReducedMotion } from '../hooks'

import { PixelCanvas } from './PixelCanvas'

/** A moment in the workshop loop with no mechanic crossing. */
const STILL_TIME_SECONDS = 14

interface WorkshopShowcaseProps {
  car: TunedCar
}

export const WorkshopShowcase = ({ car }: WorkshopShowcaseProps) => {
  const [drawScene] = useState(createWorkshopScene)
  const reducedMotion = useReducedMotion()
  return (
    <div className="showcase">
      <PixelCanvas
        className="showcase__scene"
        artHeight={120}
        minArtWidth={150}
        animated={!reducedMotion}
        label={`${car.name} on the workshop lift`}
        paint={(ctx, width, height, time) =>
          drawScene(ctx, width, height, reducedMotion ? STILL_TIME_SECONDS : time, car.id, car.upgradeLevels)
        }
      />
      <p className="showcase__plate">
        <strong>{car.name}</strong>
        <span className="tier-tag">Tier {car.tier}</span>
      </p>
    </div>
  )
}

export type PortraitState = 'owned' | 'forSale' | 'locked'

const PORTRAIT_LABELS: Record<PortraitState, string> = { owned: '', forSale: ', for sale', locked: ', locked' }

interface CarPortraitProps {
  car: CarDefinition
  state: PortraitState
}

export const CarPortrait = ({ car, state }: CarPortraitProps) => (
  <PixelCanvas
    className={`car-portrait car-portrait--${state}`}
    artHeight={CAR_HEIGHT + 8}
    minArtWidth={CAR_WIDTH + 4}
    label={`${car.name}${PORTRAIT_LABELS[state]}`}
    paint={(ctx, width, height) =>
      drawCar(ctx, car.id, (width - CAR_WIDTH) / 2, (height - CAR_HEIGHT) / 2 + CAR_GROUND_Y, {
        silhouette: state === 'locked',
      })
    }
  />
)
