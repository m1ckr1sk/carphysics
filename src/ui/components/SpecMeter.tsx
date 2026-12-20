const SEGMENTS = 12

const toSegments = (level: number): number => Math.max(1, Math.round(Math.min(1, level) * SEGMENTS))

interface SpecMeterProps {
  label: string
  value: string
  /** Fill level from 0 to 1. */
  level: number
  /** Level before upgrades. Anything above it is lit as a gain. */
  factoryLevel: number
}

export const SpecMeter = ({ label, value, level, factoryLevel }: SpecMeterProps) => {
  const factoryLit = toSegments(factoryLevel)
  // A gain always lights at least one segment, however small.
  const lit = level > factoryLevel ? Math.max(toSegments(level), factoryLit + 1) : toSegments(level)
  const getClassName = (index: number): string => {
    if (index >= lit) return 'led'
    return index < factoryLit ? 'led led--lit' : 'led led--gained'
  }
  return (
    <div className="spec-meter">
      <span>{label}</span>
      <strong>{value}</strong>
      <span className="led-bar" aria-hidden="true">
        {Array.from({ length: SEGMENTS }, (_, index) => (
          <i key={index} className={getClassName(index)} />
        ))}
      </span>
    </div>
  )
}
