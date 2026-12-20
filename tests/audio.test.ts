import { afterEach, describe, expect, it } from 'vitest'

import { getSongEvents, LOOP_START_STEP, SONG_STEPS, STEP_SECONDS, type Voice } from '../src/data/audio/themeSong.js'
import { createTelemetry } from '../src/game/race/raceEngineBridge.js'
import { detectRaceSounds, type RaceSnapshot } from '../src/game/race/raceSounds.js'
import { SAVE_KEY } from '../src/services/save/saveGame.js'
import { useAudioStore } from '../src/ui/stores/audioStore.js'
import { startPersistence } from '../src/ui/stores/persistence.js'

const F_MINOR = new Set([5, 7, 8, 10, 0, 1, 3])
const allEvents = Array.from({ length: SONG_STEPS }, (_, step) => getSongEvents(step))

describe('theme song', () => {
  it('stays in key, so nothing clashes', () => {
    for (const { notes } of allEvents.flat()) {
      for (const note of notes) expect(F_MINOR.has(note % 12)).toBe(true)
    }
  })

  it('has every instrument, and the hook arrives within ten seconds', () => {
    const voices = new Set(allEvents.flat().map(({ voice }) => voice))
    const expected: Voice[] = ['kick', 'clap', 'hat', 'openHat', 'bass', 'piano', 'lead', 'arp', 'pad']
    expect([...voices].sort()).toEqual(expected.sort())
    const hookStep = allEvents.findIndex((events) => events.some(({ voice }) => voice === 'lead'))
    expect(hookStep * STEP_SECONDS).toBeLessThan(10)
    expect(hookStep).toBe(LOOP_START_STEP)
  })

  it('is house: a kick on every beat of the chorus', () => {
    for (let step = LOOP_START_STEP; step < LOOP_START_STEP + 64; step += 1) {
      expect(getSongEvents(step).some(({ voice }) => voice === 'kick')).toBe(step % 4 === 0)
    }
  })
})

describe('race sounds', () => {
  const snapshot = (
    status: RaceSnapshot['status'], telemetry: Partial<RaceSnapshot['telemetry']> = {}, won?: boolean,
  ): RaceSnapshot => ({
    status,
    telemetry: { ...createTelemetry(), ...telemetry },
    outcome: won === undefined ? null : { won, marginMs: 1, cashWon: 1, reputationWon: 0 },
  })

  it('beeps for each light and sounds green differently', () => {
    expect(detectRaceSounds(snapshot('idle'), snapshot('countdown'))).toEqual(['lightOn'])
    expect(detectRaceSounds(snapshot('countdown'), snapshot('countdown', { startLight: 'amber' }))).toEqual(['lightOn'])
    expect(
      detectRaceSounds(snapshot('countdown', { startLight: 'amber' }), snapshot('running', { startLight: 'green' })),
    ).toEqual(['lightGo'])
  })

  it('plays shifts, nitrous and the result once each, and nothing in between', () => {
    const green = { startLight: 'green' } as const
    const before = snapshot('running', green)
    expect(detectRaceSounds(before, snapshot('running', { ...green, gear: 2, lastShiftRating: 'perfect' }))).toEqual([
      'shift-perfect',
    ])
    expect(detectRaceSounds(before, snapshot('running', { ...green, nitrousCharge: 0.8 }))).toEqual(['nitrous'])
    expect(detectRaceSounds(before, snapshot('finished', green, true))).toEqual(['win'])
    expect(detectRaceSounds(before, snapshot('finished', green, false))).toEqual(['lose'])
    expect(detectRaceSounds(before, snapshot('running', { ...green, speedKph: 50 }))).toEqual([])
  })

  it('is silent when leaving a race', () => {
    expect(detectRaceSounds(snapshot('running', { startLight: 'green', gear: 3 }), snapshot('idle'))).toEqual([])
  })
})

describe('sound setting', () => {
  afterEach(() => useAudioStore.setState(useAudioStore.getInitialState(), true))

  it('steps through the modes and is saved', () => {
    const values = new Map<string, string>()
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
    }
    const first = startPersistence(storage)
    useAudioStore.getState().cycleMode()
    expect(useAudioStore.getState().mode).toBe('effects')
    useAudioStore.getState().cycleMode()
    expect(useAudioStore.getState().mode).toBe('off')
    first.stop()
    useAudioStore.setState({ mode: 'all' })
    startPersistence(storage).stop()
    expect(useAudioStore.getState().mode).toBe('off')

    values.set(SAVE_KEY, JSON.stringify({ version: 1, player: {}, audio: { mode: 'loud' } }))
    useAudioStore.setState({ mode: 'all' })
    startPersistence(storage).stop()
    expect(useAudioStore.getState().mode).toBe('all')
  })
})
