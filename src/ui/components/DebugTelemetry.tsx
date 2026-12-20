import { useEffect, useState } from 'react'

import { getRuntimeTelemetryEntries, subscribeRuntimeTelemetry } from '../../game/race/debugLogger'

const VISIBLE_ENTRIES = 4

/** Developer readout, shown only when the URL contains ?debug. */
export const DebugTelemetry = () => {
  const [entries, setEntries] = useState(getRuntimeTelemetryEntries)
  useEffect(() => subscribeRuntimeTelemetry(setEntries), [])

  return (
    <div className="runtime-telemetry" aria-label="Race runtime telemetry">
      {entries.slice(-VISIBLE_ENTRIES).map((entry, index) => (
        <div key={`${entry.label}-${entry.timestamp}-${index}`}>
          <strong>{entry.label}</strong>{' '}
          {Object.entries(entry.details).map(([key, value]) => `${key}=${String(value)}`).join(' · ')}
        </div>
      ))}
    </div>
  )
}
