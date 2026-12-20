import { create } from 'zustand'

import { starterTrackId, trackCatalogById, type TrackDefinition, type TrackId } from '../../data/tracks/tracks'
import type { CarDefinition } from '../../data/cars/cars'
import { calculateRaceWinnings } from '../../game/economy/raceWinnings'
import { createPlaceholderRaceEngineBridge } from '../../game/race/raceEngineBridge'
import { createStartSequence } from '../../game/race/startSequence'
import type { RaceStatus, RaceTelemetry } from '../../game/race/types'

import { usePlayerStore } from './playerStore'

interface RaceStoreState {
  status: RaceStatus
  telemetry: RaceTelemetry
  selectedTrackId: TrackId
  throttlePressed: boolean
  /** Cash paid for the last finished run. */
  cashWon: number
  stageRace: (car: CarDefinition, track: TrackDefinition) => void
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
      // The loop ends here, so each run is paid exactly once.
      const cashWon = calculateRaceWinnings(telemetry, trackCatalogById[get().selectedTrackId].lengthMeters)
      usePlayerStore.getState().addCash(cashWon)
      set({ telemetry, status, cashWon })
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
  cashWon: 0,
  throttlePressed: false,
  setSelectedTrack: (trackId) => {
    set({ selectedTrackId: trackId })
  },
  stageRace: (car, track) => {
    const telemetry = raceEngine.stageRace({ car, track, startSequence: createStartSequence() })
    set({
      status: raceEngine.getStatus(),
      telemetry,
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
      throttlePressed: false,
    })
  },
}))
