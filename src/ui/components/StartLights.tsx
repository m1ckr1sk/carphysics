import { START_LIGHTS, type StartLight } from '../../game/race/startSequence'
import type { RaceStatus, RaceTelemetry } from '../../game/race/types'
import { drawStartLamp, START_LAMP_ART_SIZE } from '../art/instruments'

import { PixelCanvas } from './PixelCanvas'

const GREEN_VISIBLE_MS = 900

const CALLS: Record<StartLight, string> = { red: 'Ready', amber: 'Set', green: 'Go!' }

interface StartLightsProps {
  status: RaceStatus
  telemetry: RaceTelemetry
}

export const StartLights = ({ status, telemetry }: StartLightsProps) => {
  const { startLight, elapsedMs, jumpedStart, wheelspin } = telemetry
  const isShown = status === 'countdown' || (status === 'running' && (elapsedMs < GREEN_VISIBLE_MS || wheelspin))
  if (!isShown) return null

  return (
    <div className={`start-lights start-lights--${startLight}`}>
      <div className="start-lights__housing plate">
        {START_LIGHTS.map((light) => (
          <PixelCanvas
            key={light}
            className="start-lights__lamp"
            artHeight={START_LAMP_ART_SIZE}
            paint={(ctx) => drawStartLamp(ctx, light, light === startLight)}
          />
        ))}
      </div>
      <div role="status">
        <strong>{CALLS[startLight]}</strong>
        {jumpedStart && <p>{status === 'countdown' ? 'Too early! You will lose grip.' : 'Wheelspin!'}</p>}
      </div>
    </div>
  )
}
