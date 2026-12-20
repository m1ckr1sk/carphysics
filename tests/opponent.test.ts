import { afterEach, describe, expect, it } from 'vitest'

import { carCatalogById } from '../src/data/cars/cars.js'
import { opponentCatalog } from '../src/data/opponents/opponents.js'
import { trackCatalogById } from '../src/data/tracks/tracks.js'
import { drawForm, projectRivalMs } from '../src/game/ai/opponent.js'
import { createTelemetry } from '../src/game/race/raceEngineBridge.js'
import { decideRace } from '../src/game/race/raceOutcome.js'
import { sampleRun, simulateRun } from '../src/game/race/simulateRun.js'
import { tuneCar } from '../src/game/upgrades/tuning.js'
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

  const averageTimes = opponentCatalog.map((opponent) => projectRivalMs(opponent, track) ?? Number.POSITIVE_INFINITY)

  it('get faster on every rung, in even steps', () => {
    averageTimes.slice(1).forEach((time, index) => {
      const step = (averageTimes[index] ?? 0) - time
      expect(step, opponentCatalog[index + 1]?.name).toBeGreaterThan(300)
      expect(step, opponentCatalog[index + 1]?.name).toBeLessThan(1200)
    })
  })

  it('never get worse at driving, and need better cars, as rank rises', () => {
    const tiers = opponentCatalog.map(({ carId }) => carCatalogById[carId].tier)
    expect(tiers).toEqual([...tiers].sort((a, b) => a - b))
    opponentCatalog.slice(1).forEach((opponent, index) => {
      const below = opponentCatalog[index] ?? opponent
      expect(opponent.reactionMs).toBeLessThan(below.reactionMs)
      expect(opponent.shiftRpm).toBeGreaterThanOrEqual(below.shiftRpm)
    })
  })

  it('start within reach of a new player and end needing both a built car and good driving', () => {
    const good = { reactionMs: 350, shiftRpm: 7700, nitrousBursts: 4 }
    const casual = { reactionMs: 500, shiftRpm: 7000, nitrousBursts: 2 }
    const champion = averageTimes.at(-1) ?? 0
    const factory = carCatalogById.night_stallion
    const built = tuneCar(factory, { engine: 3, traction: 3, transmission: 3, nitrous: 3, aerodynamics: 3 })
    expect(finish(car, casual)).toBeLessThan(averageTimes[0] ?? 0)
    expect(finish(factory, good)).toBeGreaterThan(champion)
    expect(finish(built, casual)).toBeGreaterThan(champion)
    expect(finish(built, good)).toBeLessThan(champion)
  })

  it('each have their own name and paint', () => {
    expect(new Set(opponentCatalog.map(({ name }) => name)).size).toBe(opponentCatalog.length)
    expect(new Set(opponentCatalog.map(({ livery }) => livery.id)).size).toBe(opponentCatalog.length)
  })
})

describe('race outcome', () => {
  const telemetry = { ...createTelemetry(), elapsedMs: 15_000, distanceMeters: 402, speedKph: 138 }

  const quarterMile = { lengthMeters: 402, purseMultiplier: 1 }
  const rookie = { payoutMultiplier: 1, reputation: 5 }
  const champion = { payoutMultiplier: 3, reputation: 40 }

  it('gives the win to the lower time, and a dead heat to the player', () => {
    expect(decideRace(telemetry, 15_400, quarterMile, rookie)).toEqual({
      won: true, marginMs: 400, cashWon: 5166, reputationWon: 5,
    })
    expect(decideRace(telemetry, 15_000, quarterMile, rookie).won).toBe(true)
    expect(decideRace(telemetry, null, quarterMile, rookie)).toMatchObject({ won: true, marginMs: null })
  })

  it('pays more on longer tracks, to the winner and the loser', () => {
    const halfMile = { lengthMeters: 804, purseMultiplier: 1.4 }
    const run = { ...telemetry, distanceMeters: 804 }
    expect(decideRace(run, 15_400, halfMile, rookie).cashWon).toBe(Math.round(5166 * 1.4))
    expect(decideRace(run, 14_000, halfMile, rookie).cashWon).toBe(Math.round(5166 * 1.4 * 0.55))
  })

  it('pays more for tougher rivals, but only to the winner', () => {
    expect(decideRace(telemetry, 15_400, quarterMile, champion)).toMatchObject({ cashWon: 15_498, reputationWon: 40 })
    const lost = decideRace(telemetry, 14_900, quarterMile, champion)
    expect(lost).toEqual({ won: false, marginMs: 100, cashWon: 2841, reputationWon: 0 })
    expect(lost.cashWon).toBeLessThan(decideRace(telemetry, 15_400, quarterMile, rookie).cashWon)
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
