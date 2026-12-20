import { create } from 'zustand'

import { starterTrackId, trackCatalogById, type TrackDefinition, type TrackId } from '../../data/tracks/tracks'
import { carCatalogById } from '../../data/cars/cars'
import type { OpponentDefinition } from '../../data/opponents/opponents'
import { drawForm } from '../../game/ai/opponent'
import type { Promotion } from '../../game/league/ladder'
import { createPlaceholderRaceEngineBridge } from '../../game/race/raceEngineBridge'
import { decideRace, type RaceOutcome } from '../../game/race/raceOutcome'
import { simulateRun, type SimulatedRun } from '../../game/race/simulateRun'
import { createStartSequence } from '../../game/race/startSequence'
import type { RaceStatus, RaceTelemetry } from '../../game/race/types'
import type { TunedCar } from '../../game/upgrades/tuning'

import { useLeagueStore } from './leagueStore'
import { usePlayerStore } from './playerStore'

interface RaceStoreState {
  status: RaceStatus
  telemetry: RaceTelemetry
  selectedTrackId: TrackId
  throttlePressed: boolean
  /** The rival in the current race. */
  opponent: OpponentDefinition | null
  /** The rival's whole run, worked out when the race is staged. */
  opponentRun: SimulatedRun | null
  /** Set once the player crosses the line. */
  outcome: RaceOutcome | null
  /** Ladder progress earned by this race, if any. */
  promotion: Promotion | null
  stageRace: (car: TunedCar, track: TrackDefinition, opponent: OpponentDefinition) => void
  setSelectedTrack: (trackId: TrackId) => void
  setThrottlePressed: (isPressed: boolean) => void
  triggerShift: () => void
  triggerNitrous: () => void
  stopRace: () => void
}

const raceEngine = createPlaceholderRaceEngineBridge()
let frameHandle: number | null = null
let frameTimestamp = 0

const stopFrameLoop = (): void => {
  if (frameHandle !== null) {
    cancelAnimationFrame(frameHandle)
    frameHandle = null
  }
}

const beginFrameLoop = (
  set: (partial: Partial<RaceStoreState>) => void,
  get: () => RaceStoreState,
): void => {
  stopFrameLoop()
  frameTimestamp = performance.now()

  const step = (currentTimestamp: number): void => {
    const deltaMs = currentTimestamp - frameTimestamp
    frameTimestamp = currentTimestamp

    const telemetry = raceEngine.tick(deltaMs)
    const status = raceEngine.getStatus()

    if (status === 'finished') {
      // The loop ends here, so each race is recorded exactly once.
      const { selectedTrackId, opponent, opponentRun } = get()
      const { lengthMeters } = trackCatalogById[selectedTrackId]
      if (opponent) {
        const outcome = decideRace(telemetry, opponentRun?.finishMs ?? null, lengthMeters, opponent)
        usePlayerStore.getState().recordRace(outcome)
        const promotion = outcome.won ? useLeagueStore.getState().recordWin(opponent.id) : null
        set({ telemetry, status, outcome, promotion })
      }
    } else {
      set({ telemetry, status })
    }

    if (status === 'running' || status === 'countdown') {
      frameHandle = requestAnimationFrame(step)
      return
    }

    set({ throttlePressed: false })
    if (get().status !== 'idle') {
      raceEngine.setThrottlePressed(false)
    }
    frameHandle = null
  }

  frameHandle = requestAnimationFrame(step)
}

export const useRaceStore = create<RaceStoreState>((set, get) => ({
  status: raceEngine.getStatus(),
  telemetry: raceEngine.getTelemetry(),
  selectedTrackId: starterTrackId,
  opponent: null,
  opponentRun: null,
  outcome: null,
  promotion: null,
  throttlePressed: false,
  setSelectedTrack: (trackId) => {
    set({ selectedTrackId: trackId })
  },
  stageRace: (car, track, opponent) => {
    // Rivals drive the factory version, so upgrades are the player's advantage.
    const opponentRun = simulateRun({ car: carCatalogById[car.id], track }, drawForm(opponent))
    const telemetry = raceEngine.stageRace({ car, track, startSequence: createStartSequence() })
    set({
      status: raceEngine.getStatus(),
      telemetry,
      opponent,
      opponentRun,
      outcome: null,
      promotion: null,
      throttlePressed: false,
    })

    beginFrameLoop(set, get)
  },
  setThrottlePressed: (isPressed) => {
    raceEngine.setThrottlePressed(isPressed)
    set({
      throttlePressed: isPressed,
      telemetry: raceEngine.getTelemetry(),
    })
  },
  triggerShift: () => {
    const telemetry = raceEngine.shiftUp()
    set({ telemetry })
  },
  triggerNitrous: () => {
    const telemetry = raceEngine.triggerNitrous()
    set({ telemetry })
  },
  stopRace: () => {
    stopFrameLoop()
    const telemetry = raceEngine.reset()
    set({
      status: raceEngine.getStatus(),
      telemetry,
      opponent: null,
      opponentRun: null,
      outcome: null,
      promotion: null,
      throttlePressed: false,
    })
  },
}))
