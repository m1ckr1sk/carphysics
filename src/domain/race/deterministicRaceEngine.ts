import type { RaceEngine } from './engineContract.js';
import {
  applyUpgrades,
  calculateAppliedTractionForce,
  calculateDragForce,
  calculateEngineRpm,
  calculateRollingResistanceForce,
  calculateTractionLimitForce,
  calculateWheelForceFromTorque,
  calculateWheelTorqueNm,
  gradeShiftQuality,
  interpolateTorqueAtRpm,
  shiftQualityTorqueMultiplier,
} from './calculations.js';
import type {
  RaceSimulationInput,
  RaceSimulationResult,
  ShiftEvaluation,
  VehicleDefinition,
} from './types.js';

const DEFAULT_TIME_STEP_SECONDS = 0.02;
const MAX_SIMULATION_DURATION_SECONDS = 60;

interface ActiveShiftState {
  untilTimeSeconds: number;
  torqueMultiplier: number;
}

export class DeterministicRaceEngine implements RaceEngine {
  simulateRace(input: RaceSimulationInput): RaceSimulationResult {
    const timeStepSeconds = input.timeStepSeconds ?? DEFAULT_TIME_STEP_SECONDS;

    if (timeStepSeconds <= 0) {
      throw new Error('timeStepSeconds must be greater than zero.');
    }

    const preparedVehicle = applyUpgrades(input.vehicle, input.upgrades);
    if (preparedVehicle.gearbox.gearRatios.length === 0) {
      throw new Error('Vehicle gearbox must include at least one gear ratio.');
    }

    const orderedShiftEvents = [...input.shiftEvents].sort(
      (left, right) => left.timeSeconds - right.timeSeconds,
    );

    let elapsedTimeSeconds = 0;
    let speedMps = 0;
    let distanceMeters = 0;
    let currentGearIndex = 0;
    let shiftEventIndex = 0;
    let activeShiftState: ActiveShiftState | null = null;
    const shiftEvaluations: ShiftEvaluation[] = [];

    while (
      distanceMeters < input.track.lengthMeters &&
      elapsedTimeSeconds < MAX_SIMULATION_DURATION_SECONDS
    ) {
      while (shiftEventIndex < orderedShiftEvents.length) {
        const shiftEvent = orderedShiftEvents[shiftEventIndex];
        if (shiftEvent === undefined || shiftEvent.timeSeconds > elapsedTimeSeconds) {
          break;
        }

        if (currentGearIndex < preparedVehicle.gearbox.gearRatios.length - 1) {
          const shiftEvaluation = this.performShiftEvaluation(
            preparedVehicle,
            speedMps,
            currentGearIndex,
            elapsedTimeSeconds,
          );

          shiftEvaluations.push(shiftEvaluation);
          currentGearIndex += 1;
          activeShiftState = {
            untilTimeSeconds:
              elapsedTimeSeconds + preparedVehicle.gearbox.shiftTimeSeconds,
            torqueMultiplier: shiftQualityTorqueMultiplier(
              shiftEvaluation.quality,
            ),
          };
        }

        shiftEventIndex += 1;
      }

      if (
        activeShiftState !== null &&
        elapsedTimeSeconds >= activeShiftState.untilTimeSeconds
      ) {
        activeShiftState = null;
      }

      const gearRatio = getGearRatio(
        preparedVehicle.gearbox.gearRatios,
        currentGearIndex,
      );

      const engineRpm = calculateEngineRpm(
        speedMps,
        preparedVehicle.wheelRadiusM,
        gearRatio,
        preparedVehicle.gearbox.finalDriveRatio,
        preparedVehicle.idleRpm,
        preparedVehicle.redlineRpm,
      );

      const engineTorqueNm = interpolateTorqueAtRpm(
        preparedVehicle.torqueCurve,
        engineRpm,
      );

      const wheelTorqueNm = calculateWheelTorqueNm(
        engineTorqueNm,
        gearRatio,
        preparedVehicle.gearbox.finalDriveRatio,
        preparedVehicle.drivetrainEfficiency,
      );

      const requestedWheelForceN = calculateWheelForceFromTorque(
        wheelTorqueNm,
        preparedVehicle.wheelRadiusM,
      );

      const shiftAdjustedForceN =
        requestedWheelForceN * (activeShiftState?.torqueMultiplier ?? 1);

      const tractionLimitForceN = calculateTractionLimitForce(
        preparedVehicle.massKg,
        preparedVehicle.tractionCoefficient,
        input.track.surfaceGrip,
      );

      const driveForceN = calculateAppliedTractionForce(
        shiftAdjustedForceN,
        tractionLimitForceN,
      );

      const resistanceForceN =
        calculateDragForce(
          speedMps,
          preparedVehicle.dragCoefficient,
          preparedVehicle.frontalAreaM2,
          input.track.airDensityKgPerM3,
          input.track.windResistanceMultiplier,
        ) +
        calculateRollingResistanceForce(
          preparedVehicle.massKg,
          preparedVehicle.rollingResistanceCoefficient,
        );

      const accelerationMps2 = (driveForceN - resistanceForceN) / preparedVehicle.massKg;

      speedMps = Math.max(0, speedMps + accelerationMps2 * timeStepSeconds);
      distanceMeters += speedMps * timeStepSeconds;
      elapsedTimeSeconds += timeStepSeconds;
    }

    return {
      elapsedTimeSeconds,
      terminalSpeedMps: speedMps,
      distanceMeters,
      shiftEvaluations,
    };
  }

  private performShiftEvaluation(
    vehicle: VehicleDefinition,
    speedMps: number,
    gearIndex: number,
    timeSeconds: number,
  ): ShiftEvaluation {
    const gearRatio = getGearRatio(vehicle.gearbox.gearRatios, gearIndex);

    const rpm = calculateEngineRpm(
      speedMps,
      vehicle.wheelRadiusM,
      gearRatio,
      vehicle.gearbox.finalDriveRatio,
      vehicle.idleRpm,
      vehicle.redlineRpm,
    );

    return {
      timeSeconds,
      gearFrom: gearIndex + 1,
      gearTo: gearIndex + 2,
      rpm,
      quality: gradeShiftQuality(rpm, vehicle.optimalShiftRpm, vehicle.redlineRpm),
    };
  }
}

function getGearRatio(gearRatios: number[], gearIndex: number): number {
  const ratio = gearRatios[gearIndex] ?? gearRatios[gearRatios.length - 1];
  if (ratio === undefined) {
    throw new Error('Vehicle gearbox must include at least one gear ratio.');
  }

  return ratio;
}
