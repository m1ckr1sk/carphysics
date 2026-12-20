import { MAX_RPM, SHIFT_WINDOWS } from '../../game/race/shiftWindows'
import type { RaceTelemetry } from '../../game/race/types'
import { drawTachometer, rpmZoneColor } from '../art/instruments'

import { PixelCanvas } from './PixelCanvas'

const DIAL_ART_SIZE = 58
const SHIFT_LIGHT_COUNT = 15
const SHIFT_LIGHT_START_RPM = 4000
const SHIFT_LIGHT_STEP_RPM = (MAX_RPM - SHIFT_LIGHT_START_RPM) / SHIFT_LIGHT_COUNT
const NITROUS_SEGMENTS = 10

interface RaceDashboardProps {
  telemetry: RaceTelemetry
}

export const RaceDashboard = ({ telemetry }: RaceDashboardProps) => {
  const { rpm, gear, speedKph, nitrousCharge } = telemetry
  const inPerfectWindow = rpm >= SHIFT_WINDOWS.perfectMinRpm && rpm <= SHIFT_WINDOWS.perfectMaxRpm

  return (
    <div className={`dashboard plate ${inPerfectWindow ? 'dashboard--shift-now' : ''}`}>
      <div
        className="shift-lights"
        role="meter"
        aria-label="Engine RPM"
        aria-valuemin={0}
        aria-valuemax={MAX_RPM}
        aria-valuenow={rpm}
      >
        {Array.from({ length: SHIFT_LIGHT_COUNT }, (_, index) => {
          const threshold = SHIFT_LIGHT_START_RPM + (index + 0.5) * SHIFT_LIGHT_STEP_RPM
          return (
            <i key={index} style={rpm >= threshold ? { backgroundColor: rpmZoneColor(threshold) } : undefined} />
          )
        })}
      </div>
      <PixelCanvas
        className="dashboard__dial"
        artHeight={DIAL_ART_SIZE}
        paint={(ctx, width) => drawTachometer(ctx, width, rpm)}
      />
      <p className="readout readout--speed">
        <small>km/h</small>
        <strong>{speedKph}</strong>
      </p>
      <p className="readout readout--gear">
        <small>Gear</small>
        <strong>{gear}</strong>
      </p>
      <div className="readout readout--nitrous">
        <small>Nitrous {Math.round(nitrousCharge * 100)}%</small>
        <span className="led-bar led-bar--nitrous" aria-hidden="true">
          {Array.from({ length: NITROUS_SEGMENTS }, (_, index) => (
            <i key={index} className={nitrousCharge * NITROUS_SEGMENTS >= index + 0.5 ? 'led led--lit' : 'led'} />
          ))}
        </span>
      </div>
    </div>
  )
}
