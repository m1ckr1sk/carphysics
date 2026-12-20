const SEGMENTS = 12

interface SpecMeterProps {
  label: string
  value: string
  /** Fill level from 0 to 1. */
  level: number
}

export const SpecMeter = ({ label, value, level }: SpecMeterProps) => {
  const lit = Math.max(1, Math.round(Math.min(1, level) * SEGMENTS))
  return (
    <div className="spec-meter">
      <span>{label}</span>
      <strong>{value}</strong>
      <span className="led-bar" aria-hidden="true">
        {Array.from({ length: SEGMENTS }, (_, index) => (
          <i key={index} className={index < lit ? 'led led--lit' : 'led'} />
        ))}
      </span>
    </div>
  )
}
