export interface TorqueCurvePoint {
  rpm: number;
  torqueNm: number;
}

export interface GearboxDefinition {
  finalDriveRatio: number;
  gearRatios: number[];
  shiftTimeSeconds: number;
}

export interface VehicleDefinition {
  id: string;
  name: string;
  tier: 1 | 2 | 3 | 4;
  massKg: number;
  wheelRadiusM: number;
  dragCoefficient: number;
  frontalAreaM2: number;
  rollingResistanceCoefficient: number;
  tractionCoefficient: number;
  drivetrainEfficiency: number;
  idleRpm: number;
  redlineRpm: number;
  optimalShiftRpm: number;
  gearbox: GearboxDefinition;
  torqueCurve: TorqueCurvePoint[];
}

export interface TrackDefinition {
  id: string;
  name: string;
  lengthMeters: number;
  surfaceGrip: number;
  airDensityKgPerM3: number;
  windResistanceMultiplier: number;
}

export interface VehicleModifier {
  torqueMultiplier: number;
  tractionMultiplier: number;
  dragCoefficientMultiplier: number;
  shiftTimeMultiplier: number;
}

export type UpgradeCategory =
  | 'engine'
  | 'traction'
  | 'aerodynamics'
  | 'transmission'
  | 'nitrous';

export interface UpgradeDefinition {
  id: string;
  name: string;
  category: UpgradeCategory;
  cost: number;
  modifiers: Partial<VehicleModifier>;
}

export interface ShiftEvent {
  timeSeconds: number;
}

export type ShiftQuality = 'perfect' | 'good' | 'early' | 'late' | 'missed';

export interface ShiftEvaluation {
  timeSeconds: number;
  gearFrom: number;
  gearTo: number;
  rpm: number;
  quality: ShiftQuality;
}

export interface RaceSimulationInput {
  vehicle: VehicleDefinition;
  track: TrackDefinition;
  upgrades: UpgradeDefinition[];
  shiftEvents: ShiftEvent[];
  timeStepSeconds?: number;
}

export interface RaceSimulationResult {
  elapsedTimeSeconds: number;
  terminalSpeedMps: number;
  distanceMeters: number;
  shiftEvaluations: ShiftEvaluation[];
}
