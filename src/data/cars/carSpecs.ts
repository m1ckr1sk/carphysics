import type { CarDefinition } from './cars'

/** Full-scale values for the garage meters. */
const METER_RANGE = {
  horsepower: 500,
  gripMin: 0.8,
  gripMax: 1.08,
  weightKg: 1800,
  powerPerTonne: 350,
} as const

export interface CarSpec {
  label: string
  value: string
  level: number
}

export const getCarSpecs = (car: CarDefinition): readonly CarSpec[] => {
  const powerPerTonne = car.horsepower / (car.weightKg / 1000)
  return [
    { label: 'Power', value: `${car.horsepower} HP`, level: car.horsepower / METER_RANGE.horsepower },
    {
      label: 'Launch Grip',
      value: car.launchGrip.toFixed(2),
      level: (car.launchGrip - METER_RANGE.gripMin) / (METER_RANGE.gripMax - METER_RANGE.gripMin),
    },
    { label: 'Weight', value: `${car.weightKg} kg`, level: car.weightKg / METER_RANGE.weightKg },
    {
      label: 'Power per Tonne',
      value: `${Math.round(powerPerTonne)} HP`,
      level: powerPerTonne / METER_RANGE.powerPerTonne,
    },
  ]
}
