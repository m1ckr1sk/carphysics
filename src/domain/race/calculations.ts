import type {
  ShiftQuality,
  TorqueCurvePoint,
  UpgradeDefinition,
  VehicleDefinition,
  VehicleModifier,
} from './types.js';

export const GRAVITY_MPS2 = 9.81;

const DEFAULT_VEHICLE_MODIFIER: VehicleModifier = {
  torqueMultiplier: 1,
  tractionMultiplier: 1,
  dragCoefficientMultiplier: 1,
  shiftTimeMultiplier: 1,
};

export function mergeVehicleModifiers(upgrades: UpgradeDefinition[]): VehicleModifier {
  return upgrades.reduce<VehicleModifier>((accumulator, upgrade) => {
    return {
      torqueMultiplier:
        accumulator.torqueMultiplier * (upgrade.modifiers.torqueMultiplier ?? 1),
      tractionMultiplier:
        accumulator.tractionMultiplier * (upgrade.modifiers.tractionMultiplier ?? 1),
      dragCoefficientMultiplier:
        accumulator.dragCoefficientMultiplier *
        (upgrade.modifiers.dragCoefficientMultiplier ?? 1),
      shiftTimeMultiplier:
        accumulator.shiftTimeMultiplier * (upgrade.modifiers.shiftTimeMultiplier ?? 1),
    };
  }, DEFAULT_VEHICLE_MODIFIER);
}

export function applyUpgrades(
  vehicle: VehicleDefinition,
  upgrades: UpgradeDefinition[],
): VehicleDefinition {
  const modifiers = mergeVehicleModifiers(upgrades);

  return {
    ...vehicle,
    tractionCoefficient: vehicle.tractionCoefficient * modifiers.tractionMultiplier,
    dragCoefficient: vehicle.dragCoefficient * modifiers.dragCoefficientMultiplier,
    gearbox: {
      ...vehicle.gearbox,
      shiftTimeSeconds: vehicle.gearbox.shiftTimeSeconds * modifiers.shiftTimeMultiplier,
    },
    torqueCurve: vehicle.torqueCurve.map((point) => ({
      rpm: point.rpm,
      torqueNm: point.torqueNm * modifiers.torqueMultiplier,
    })),
  };
}

export function calculateEngineRpm(
  speedMps: number,
  wheelRadiusM: number,
  gearRatio: number,
  finalDriveRatio: number,
  idleRpm: number,
  redlineRpm: number,
): number {
  const wheelRadiansPerSecond = speedMps / wheelRadiusM;
  const engineRevolutionsPerSecond =
    (wheelRadiansPerSecond * gearRatio * finalDriveRatio) / (2 * Math.PI);
  const rpm = engineRevolutionsPerSecond * 60;
  return clamp(rpm, idleRpm, redlineRpm);
}

export function interpolateTorqueAtRpm(
  torqueCurve: TorqueCurvePoint[],
  rpm: number,
): number {
  if (torqueCurve.length === 0) {
    throw new Error('Torque curve cannot be empty.');
  }

  const sortedCurve = [...torqueCurve].sort((a, b) => a.rpm - b.rpm);
  const [firstPoint, ...remainingPoints] = sortedCurve;

  if (firstPoint === undefined) {
    throw new Error('Torque curve cannot be empty.');
  }

  if (rpm <= firstPoint.rpm) {
    return firstPoint.torqueNm;
  }

  let previousPoint = firstPoint;
  for (const currentPoint of remainingPoints) {
    if (rpm <= currentPoint.rpm) {
      const range = currentPoint.rpm - previousPoint.rpm;
      const t = range === 0 ? 0 : (rpm - previousPoint.rpm) / range;
      return previousPoint.torqueNm + t * (currentPoint.torqueNm - previousPoint.torqueNm);
    }

    previousPoint = currentPoint;
  }

  return previousPoint.torqueNm;
}

export function calculateWheelTorqueNm(
  engineTorqueNm: number,
  gearRatio: number,
  finalDriveRatio: number,
  drivetrainEfficiency: number,
): number {
  return engineTorqueNm * gearRatio * finalDriveRatio * drivetrainEfficiency;
}

export function calculateWheelForceFromTorque(
  wheelTorqueNm: number,
  wheelRadiusM: number,
): number {
  return wheelTorqueNm / wheelRadiusM;
}

export function calculateTractionLimitForce(
  vehicleMassKg: number,
  tractionCoefficient: number,
  surfaceGrip: number,
): number {
  return vehicleMassKg * GRAVITY_MPS2 * tractionCoefficient * surfaceGrip;
}

export function calculateAppliedTractionForce(
  requestedForceN: number,
  tractionLimitForceN: number,
): number {
  return clamp(requestedForceN, 0, tractionLimitForceN);
}

export function calculateDragForce(
  speedMps: number,
  dragCoefficient: number,
  frontalAreaM2: number,
  airDensityKgPerM3: number,
  windResistanceMultiplier: number,
): number {
  return (
    0.5 *
    dragCoefficient *
    frontalAreaM2 *
    airDensityKgPerM3 *
    speedMps *
    speedMps *
    windResistanceMultiplier
  );
}

export function calculateRollingResistanceForce(
  vehicleMassKg: number,
  rollingResistanceCoefficient: number,
): number {
  return vehicleMassKg * GRAVITY_MPS2 * rollingResistanceCoefficient;
}

export function gradeShiftQuality(
  shiftRpm: number,
  optimalShiftRpm: number,
  redlineRpm: number,
): ShiftQuality {
  if (shiftRpm > redlineRpm * 1.03 || shiftRpm < optimalShiftRpm * 0.45) {
    return 'missed';
  }

  const deltaRpm = shiftRpm - optimalShiftRpm;
  const absoluteDeltaRpm = Math.abs(deltaRpm);

  if (absoluteDeltaRpm <= 75) {
    return 'perfect';
  }

  if (absoluteDeltaRpm <= 220) {
    return 'good';
  }

  if (absoluteDeltaRpm <= 600) {
    return deltaRpm < 0 ? 'early' : 'late';
  }

  return 'missed';
}

export function shiftQualityTorqueMultiplier(quality: ShiftQuality): number {
  switch (quality) {
    case 'perfect':
      return 1;
    case 'good':
      return 0.98;
    case 'early':
      return 0.9;
    case 'late':
      return 0.87;
    case 'missed':
      return 0.72;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
