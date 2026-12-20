import type { RaceEngineBridge, RaceStartConfig, RaceStatus, RaceTelemetry, ShiftRating } from './types.js'
import { logRaceDebug } from './debugLogger.js'
import { MAX_RPM, SHIFT_WINDOWS } from './shiftWindows.js'

const IDLE_RPM = 1100
const MAX_GEAR = 6
const SHIFT_DROP_RPM = 1900
const NITROUS_DURATION_MS = 950
const NITROUS_DRAIN = 0.2
/** Extra drive from nitrous on a factory car. */
const NITROUS_EXTRA_FORCE = 0.4
/** Jump-start penalty: for this long on the throttle, most of the drive is lost to wheelspin. */
const WHEELSPIN_DURATION_MS = 1000
const WHEELSPIN_FORCE_MULTIPLIER = 0.35
/** Revs flare while spinning, but stay below the shift windows so the lights never mislead. */
const WHEELSPIN_RPM = 5200
const NITROUS_RECHARGE_PER_SECOND = 0.06
const MAX_FRAME_DELTA_MS = 100
const GEAR_RATIOS = [3.2, 2.26, 1.68, 1.29, 1.04, 0.82]
const FINAL_DRIVE_RATIO = 3.42
const WHEEL_RADIUS_M = 0.33
const DRAG_COEFFICIENT = 0.88
const ROLLING_RESISTANCE_COEFFICIENT = 11.5
const RACE_DEBUG = true

export const createTelemetry = (): RaceTelemetry => ({
  elapsedMs: 0,
  speedKph: 0,
  rpm: IDLE_RPM,
  gear: 1,
  distanceMeters: 0,
  reactionMs: null,
  nitrousCharge: 1,
  lastShiftRating: 'none',
  startLight: 'red',
  jumpedStart: false,
  wheelspin: false,
})

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

const getCurrentGearRatio = (gear: number): number => {
  const index = Math.max(0, Math.min(gear - 1, GEAR_RATIOS.length - 1))
  const ratio = GEAR_RATIOS[index]
  return ratio ?? GEAR_RATIOS[GEAR_RATIOS.length - 1] ?? 1
}

const getGearMaxSpeedKph = (gear: number, rpm: number): number => {
  const ratio = getCurrentGearRatio(gear)
  const wheelRpm = rpm / (ratio * FINAL_DRIVE_RATIO)
  const wheelCircumferenceM = 2 * Math.PI * WHEEL_RADIUS_M
  const metersPerMinute = wheelRpm * wheelCircumferenceM
  return (metersPerMinute / 60) * 3.6
}

const getEngineTorqueNm = (rpm: number, horsepower: number): number => {
  const clampedRpm = clamp(rpm, 1400, 7000)
  return (horsepower * 5252) / clampedRpm
}

const evaluateShift = (rpm: number): Exclude<ShiftRating, 'none'> => {
  if (rpm >= SHIFT_WINDOWS.perfectMinRpm && rpm <= SHIFT_WINDOWS.perfectMaxRpm) {
    return 'perfect'
  }

  if (rpm >= SHIFT_WINDOWS.goodMinRpm && rpm <= SHIFT_WINDOWS.goodMaxRpm) {
    return 'good'
  }

  if (rpm < SHIFT_WINDOWS.goodMinRpm) {
    return 'early'
  }

  return 'late'
}

interface RaceEngineOptions {
  /** Set to false for background simulations that should not appear in telemetry. */
  debug?: boolean
}

export const createPlaceholderRaceEngineBridge = ({
  debug = RACE_DEBUG,
}: RaceEngineOptions = {}): RaceEngineBridge => {
  const debugRaceState = (label: string, details: Record<string, string | number | boolean>): void => {
    if (debug) {
      logRaceDebug(label, details)
    }
  }

  let status: RaceStatus = 'idle'
  let raceConfig: RaceStartConfig | null = null
  let telemetry = createTelemetry()
  let speedMetersPerSecond = 0
  let throttlePressed = false
  let nitrousBoostRemainingMs = 0
  let countdownRemainingMs = 0
  let wheelspinRemainingMs = 0
  /** Engine speed implied by road speed, ignoring any wheelspin flare on the gauge. */
  let drivenRpm = IDLE_RPM

  const syncRpm = (): void => {
    const gearRatio = getCurrentGearRatio(telemetry.gear)
    const wheelRpm = (speedMetersPerSecond * 60) / (2 * Math.PI * WHEEL_RADIUS_M)
    const engineRpm = wheelRpm * gearRatio * FINAL_DRIVE_RATIO

    drivenRpm = clamp(Math.round(engineRpm), IDLE_RPM, MAX_RPM)
    telemetry = {
      ...telemetry,
      rpm: telemetry.wheelspin ? Math.max(drivenRpm, WHEELSPIN_RPM) : drivenRpm,
    }
  }

  const finishRun = (): void => {
    status = 'finished'
    throttlePressed = false
    nitrousBoostRemainingMs = 0
    telemetry = { ...telemetry, wheelspin: false }
    debugRaceState('finishRun', {
      speedKph: telemetry.speedKph,
      finalGear: telemetry.gear,
      finalRpm: telemetry.rpm,
      distanceMeters: telemetry.distanceMeters,
    })
  }

  return {
    stageRace(config) {
      raceConfig = config
      const { startSequence } = config
      countdownRemainingMs = startSequence ? startSequence.redMs + startSequence.amberMs : 0
      status = startSequence ? 'countdown' : 'running'
      telemetry = { ...createTelemetry(), startLight: startSequence ? 'red' : 'green' }
      wheelspinRemainingMs = 0
      drivenRpm = IDLE_RPM
      speedMetersPerSecond = 0
      throttlePressed = false
      nitrousBoostRemainingMs = 0

      debugRaceState('stageRace', {
        car: config.car.name,
        track: config.track.name,
        horsepower: config.car.horsepower,
        weightKg: config.car.weightKg,
        launchGrip: config.car.launchGrip,
      })

      return telemetry
    },
    setThrottlePressed(isPressed) {
      throttlePressed = isPressed
      if (status === 'countdown' && isPressed) {
        wheelspinRemainingMs = WHEELSPIN_DURATION_MS
        telemetry = { ...telemetry, jumpedStart: true }
      }
      debugRaceState('throttle', {
        isPressed,
        speedKph: telemetry.speedKph,
        gear: telemetry.gear,
      })
    },
    shiftUp() {
      if (status !== 'running' || telemetry.gear >= MAX_GEAR) {
        return telemetry
      }

      const shiftRating = evaluateShift(drivenRpm)
      // Only clean shifts gain from a better gearbox.
      const shiftGain = raceConfig?.car.shiftGainMultiplier ?? 1
      const speedCorrectionByShift: Record<Exclude<ShiftRating, 'none'>, number> = {
        perfect: 1 + 0.12 * shiftGain,
        good: 1 + 0.06 * shiftGain,
        early: 1,
        late: 0.96,
      }

      speedMetersPerSecond *= speedCorrectionByShift[shiftRating]
      drivenRpm = clamp(Math.round(drivenRpm * 0.7 + SHIFT_DROP_RPM * 0.18), IDLE_RPM, MAX_RPM)
      telemetry = {
        ...telemetry,
        gear: telemetry.gear + 1,
        rpm: drivenRpm,
        lastShiftRating: shiftRating,
      }

      debugRaceState('shiftUp', {
        fromGear: telemetry.gear - 1,
        toGear: telemetry.gear,
        speedKph: telemetry.speedKph,
        rpm: telemetry.rpm,
        rating: shiftRating,
      })

      return telemetry
    },
    triggerNitrous() {
      if (status !== 'running' || telemetry.nitrousCharge < NITROUS_DRAIN) {
        return telemetry
      }

      nitrousBoostRemainingMs = NITROUS_DURATION_MS
      telemetry = {
        ...telemetry,
        nitrousCharge: clamp(telemetry.nitrousCharge - NITROUS_DRAIN, 0, 1),
      }

      debugRaceState('nitrous', {
        remainingMs: nitrousBoostRemainingMs,
        speedKph: telemetry.speedKph,
        gear: telemetry.gear,
      })

      return telemetry
    },
    tick(deltaMs) {
      if ((status !== 'running' && status !== 'countdown') || raceConfig === null) {
        return telemetry
      }

      let frameDeltaMs = clamp(deltaMs, 0, MAX_FRAME_DELTA_MS)

      if (status === 'countdown') {
        countdownRemainingMs -= frameDeltaMs
        if (countdownRemainingMs > 0) {
          const amberMs = raceConfig.startSequence?.amberMs ?? 0
          telemetry = {
            ...telemetry,
            startLight: countdownRemainingMs > amberMs ? 'red' : 'amber',
            wheelspin: throttlePressed,
          }
          syncRpm()
          return telemetry
        }
        status = 'running'
        telemetry = { ...telemetry, startLight: 'green' }
        // Time past green in this frame belongs to the race clock.
        frameDeltaMs = Math.abs(countdownRemainingMs)
      }

      const deltaSeconds = frameDeltaMs / 1000

      telemetry = {
        ...telemetry,
        elapsedMs: telemetry.elapsedMs + frameDeltaMs,
      }

      if (telemetry.reactionMs === null && throttlePressed) {
        telemetry = {
          ...telemetry,
          reactionMs: telemetry.elapsedMs,
        }
      }

      const gearRatio = getCurrentGearRatio(telemetry.gear)
      const tractionFactor = raceConfig.car.launchGrip * raceConfig.track.surfaceGrip
      const engineTorqueNm = getEngineTorqueNm(drivenRpm, raceConfig.car.horsepower)
      const wheelTorqueNm =
        engineTorqueNm * gearRatio * FINAL_DRIVE_RATIO * 0.9 * tractionFactor * (throttlePressed ? 1 : 0)
      const isSpinning = throttlePressed && wheelspinRemainingMs > 0
      if (isSpinning) {
        wheelspinRemainingMs -= frameDeltaMs
      }
      const nitrousMultiplier =
        nitrousBoostRemainingMs > 0 ? 1 + NITROUS_EXTRA_FORCE * (raceConfig.car.nitrousMultiplier ?? 1) : 1
      // Nitrous cannot help while the tyres have no grip.
      const driveMultiplier = isSpinning ? WHEELSPIN_FORCE_MULTIPLIER : nitrousMultiplier
      const tractiveForceN = (wheelTorqueNm / WHEEL_RADIUS_M) * driveMultiplier
      const dragForceN =
        DRAG_COEFFICIENT *
        (raceConfig.car.dragMultiplier ?? 1) *
        speedMetersPerSecond *
        speedMetersPerSecond *
        raceConfig.track.windResistance
      const rollingResistanceN =
        ROLLING_RESISTANCE_COEFFICIENT * speedMetersPerSecond * raceConfig.track.surfaceGrip
      const forceBalanceN =
        tractiveForceN - dragForceN - rollingResistanceN - (throttlePressed ? 0 : 160)
      const netAcceleration = forceBalanceN / raceConfig.car.weightKg

      speedMetersPerSecond = clamp(
        speedMetersPerSecond + netAcceleration * deltaSeconds,
        0,
        getGearMaxSpeedKph(telemetry.gear, MAX_RPM) / 3.6,
      )

      telemetry = {
        ...telemetry,
        wheelspin: isSpinning,
        speedKph: Math.round(speedMetersPerSecond * 3.6),
        distanceMeters: telemetry.distanceMeters + speedMetersPerSecond * deltaSeconds,
      }

      if (nitrousBoostRemainingMs > 0) {
        nitrousBoostRemainingMs = Math.max(0, nitrousBoostRemainingMs - frameDeltaMs)
      } else {
        telemetry = {
          ...telemetry,
          nitrousCharge: clamp(
            telemetry.nitrousCharge + NITROUS_RECHARGE_PER_SECOND * deltaSeconds,
            0,
            1,
          ),
        }
      }

      syncRpm()

      if (telemetry.elapsedMs % 250 <= frameDeltaMs) {
        debugRaceState('tick', {
          elapsedMs: telemetry.elapsedMs,
          speedKph: telemetry.speedKph,
          gear: telemetry.gear,
          rpm: telemetry.rpm,
          throttlePressed,
          reactionMs: telemetry.reactionMs ?? -1,
          gearMaxSpeedKph: Number(getGearMaxSpeedKph(telemetry.gear, telemetry.rpm).toFixed(1)),
          netAcceleration: Number(netAcceleration.toFixed(3)),
        })
      }

      if (telemetry.distanceMeters >= raceConfig.track.lengthMeters) {
        telemetry = {
          ...telemetry,
          distanceMeters: raceConfig.track.lengthMeters,
        }
        finishRun()
      }

      return telemetry
    },
    reset() {
      raceConfig = null
      status = 'idle'
      telemetry = createTelemetry()
      speedMetersPerSecond = 0
      throttlePressed = false
      nitrousBoostRemainingMs = 0
      countdownRemainingMs = 0
      wheelspinRemainingMs = 0
      drivenRpm = IDLE_RPM

      return telemetry
    },
    getStatus() {
      return status
    },
    getTelemetry() {
      return telemetry
    },
  }
}

