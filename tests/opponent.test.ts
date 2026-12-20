import { afterEach, describe, expect, it } from 'vitest'

import { carCatalog, carCatalogById } from '../src/data/cars/cars.js'
import { opponentCatalog } from '../src/data/opponents/opponents.js'
import { trackCatalogById } from '../src/data/tracks/tracks.js'
import { drawForm } from '../src/game/ai/opponent.js'
import { createTelemetry } from '../src/game/race/raceEngineBridge.js'
import { decideRace } from '../src/game/race/raceOutcome.js'
import { sampleRun, simulateRun } from '../src/game/race/simulateRun.js'
import { usePlayerStore } from '../src/ui/stores/playerStore.js'

const track = trackCatalogById.industrial_raceway
const car = carCatalogById.starter_hatch
const finish = (entry: typeof car, driver: Parameters<typeof simulateRun>[1]): number =>
  simulateRun({ car: entry, track }, driver).finishMs ?? Number.POSITIVE_INFINITY

describe('rival form', () => {
  it('keeps reactions within their spread', () => {
    for (const opponent of opponentCatalog) {
      for (const roll of [0, 0.5, 1]) {
        const { reactionMs } = drawForm(opponent, () => roll)
        expect(Math.abs(reactionMs - opponent.reactionMs)).toBeLessThanOrEqual(opponent.reactionSpreadMs)
      }
    }
  })
})

describe('rival runs', () => {
  it('are identical for the same driver', () => {
    const driver = drawForm(opponentCatalog[0], () => 0.3)
    expect(simulateRun({ car, track }, driver)).toEqual(simulateRun({ car, track }, driver))
  })

  it('wait on the line, cross at the finish time, then roll out and stop', () => {
    const run = simulateRun({ car, track }, { reactionMs: 500, shiftRpm: 7700, nitrousBursts: 1 })
    expect(sampleRun(run, 0).distanceMeters).toBe(0)
    expect(sampleRun(run, 400).distanceMeters).toBe(0)
    expect(sampleRun(run, (run.finishMs ?? 0) - 100).distanceMeters).toBeLessThan(track.lengthMeters)
    expect(sampleRun(run, run.finishMs ?? 0).distanceMeters).toBeCloseTo(track.lengthMeters)
    const stopped = sampleRun(run, 60_000)
    expect(stopped.distanceMeters).toBeGreaterThan(track.lengthMeters)
    expect(stopped.speedKph).toBeLessThan(1)
  })

  it.each(carCatalog)('get faster by rank in $name, and all can be beaten', (entry) => {
    const times = opponentCatalog.map((opponent) => finish(entry, opponent))
    expect(times).toEqual([...times].sort((a, b) => b - a))
    const sharpPlayer = finish(entry, { reactionMs: 250, shiftRpm: 7650, nitrousBursts: 6 })
    expect(sharpPlayer).toBeLessThan(Math.min(...times))
  })
})

describe('race outcome', () => {
  const telemetry = { ...createTelemetry(), elapsedMs: 15_000, distanceMeters: 402, speedKph: 138 }

  const rookie = { payoutMultiplier: 1, reputation: 5 }
  const champion = { payoutMultiplier: 3, reputation: 40 }

  it('gives the win to the lower time, and a dead heat to the player', () => {
    expect(decideRace(telemetry, 15_400, 402, rookie)).toEqual({
      won: true, marginMs: 400, cashWon: 5166, reputationWon: 5,
    })
    expect(decideRace(telemetry, 15_000, 402, rookie).won).toBe(true)
    expect(decideRace(telemetry, null, 402, rookie)).toMatchObject({ won: true, marginMs: null })
  })

  it('pays more for tougher rivals, but only to the winner', () => {
    expect(decideRace(telemetry, 15_400, 402, champion)).toMatchObject({ cashWon: 15_498, reputationWon: 40 })
    const lost = decideRace(telemetry, 14_900, 402, champion)
    expect(lost).toEqual({ won: false, marginMs: 100, cashWon: 2841, reputationWon: 0 })
    expect(lost.cashWon).toBeLessThan(decideRace(telemetry, 15_400, 402, rookie).cashWon)
  })
})

describe('player record', () => {
  afterEach(() => usePlayerStore.setState(usePlayerStore.getInitialState(), true))

  it('counts the result and banks the rewards', () => {
    usePlayerStore.getState().recordRace({ won: true, cashWon: 5166, reputationWon: 5 })
    usePlayerStore.getState().recordRace({ won: false, cashWon: 2841, reputationWon: 0 })
    expect(usePlayerStore.getState()).toMatchObject({ wins: 13, losses: 5, reputation: 20, cash: 6200 + 5166 + 2841 })
  })
})
