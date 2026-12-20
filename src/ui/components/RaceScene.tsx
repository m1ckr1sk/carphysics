import { useState } from 'react'

import { createRaceScene, type RaceFrame } from '../art/raceScene'
import { useReducedMotion } from '../hooks'

import { PixelCanvas } from './PixelCanvas'

const RACE_ART_HEIGHT = 225
const RACE_MIN_ART_WIDTH = 180

type RaceSceneProps = Omit<RaceFrame, 'reducedMotion'> & { className?: string; artHeight?: number }

export const RaceScene = ({ className = '', artHeight = RACE_ART_HEIGHT, ...frame }: RaceSceneProps) => {
  const [drawScene] = useState(createRaceScene)
  const reducedMotion = useReducedMotion()
  return (
    <PixelCanvas
      className={`race-scene ${className}`}
      artHeight={artHeight}
      minArtWidth={RACE_MIN_ART_WIDTH}
      animated={frame.status !== 'idle' || !reducedMotion}
      paint={(ctx, width, height, time) => drawScene(ctx, width, height, time, { ...frame, reducedMotion })}
    />
  )
}
