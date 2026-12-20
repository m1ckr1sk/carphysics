import { trackCatalog, type TrackDefinition, type TrackId } from '../../data/tracks/tracks'

interface TrackPickerProps {
  track: TrackDefinition
  onPick: (id: TrackId) => void
}

/** Steps through the tracks one at a time, so it takes a single row on a phone. */
export const TrackPicker = ({ track, onPick }: TrackPickerProps) => {
  const index = trackCatalog.findIndex(({ id }) => id === track.id)
  const step = (by: number): void => {
    const next = trackCatalog[(index + by + trackCatalog.length) % trackCatalog.length]
    if (next) onPick(next.id)
  }

  return (
    <section className="track-picker plate" aria-label="Track">
      <button type="button" className="track-picker__step" aria-label="Previous track" onClick={() => step(-1)}>
        {'<'}
      </button>
      <div className="track-picker__name" aria-live="polite">
        <strong>{track.name}</strong>
        <span>
          {track.lengthMeters}m · {track.conditions} · {track.purseMultiplier}x prize
        </span>
        <small>
          Track {index + 1} of {trackCatalog.length}
        </small>
      </div>
      <button type="button" className="track-picker__step" aria-label="Next track" onClick={() => step(1)}>
        {'>'}
      </button>
    </section>
  )
}
