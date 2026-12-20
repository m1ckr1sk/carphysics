import type { ShiftRating } from '../../game/race/types'

interface ShiftCalloutProps {
  gear: number
  rating: ShiftRating
}

/** Keyed by gear so each new shift replays the stamp animation. */
export const ShiftCallout = ({ gear, rating }: ShiftCalloutProps) =>
  rating === 'none' ? null : (
    <div key={gear} className={`shift-callout shift-callout--${rating}`} role="status">
      <strong>{rating}</strong>
      <span>Shift</span>
    </div>
  )
