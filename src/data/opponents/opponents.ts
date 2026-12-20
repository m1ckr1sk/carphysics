import type { CarId } from '../cars/cars.js'
import type { UpgradeLevels } from '../upgrades/upgrades.js'

/** Paint for a rival's car, so it never matches the player's. Highlight to deep shadow. */
export interface Livery {
  id: string
  paint: readonly [string, string, string, string, string]
  stripe: string
}

/** Easiest first. */
export const RANKS = ['Rookie', 'Club', 'Pro', 'Champion'] as const
export type Rank = (typeof RANKS)[number]

export interface OpponentDefinition {
  id: string
  name: string
  rank: Rank
  carId: CarId
  /** Parts fitted to their car, by stage. */
  upgrades: UpgradeLevels
  /** Average time from green to throttle. */
  reactionMs: number
  /** Reaction varies by up to this much either way between races. */
  reactionSpreadMs: number
  shiftRpm: number
  nitrousBursts: number
  /** Winner's cash, as a multiple of the basic purse. */
  payoutMultiplier: number
  /** Reputation earned for each win. */
  reputation: number
  livery: Livery
}

/**
 * The league ladder, easiest first. Beating a rival unlocks the next.
 * Difficulty rises through the car, the parts on it and the driver's skill.
 * After changing any of those, run the tests: they check that the steps stay even and beatable.
 */
export const opponentCatalog: readonly [OpponentDefinition, ...OpponentDefinition[]] = [
  {
    id: 'sparks_malone', name: 'Sparks Malone', rank: 'Rookie',
    carId: 'starter_hatch', upgrades: {},
    reactionMs: 750, reactionSpreadMs: 150, shiftRpm: 6700, nitrousBursts: 0,
    payoutMultiplier: 1, reputation: 5,
    livery: { id: 'rust', paint: ['#f3d3a2', '#c99a5e', '#9a6b3c', '#6b4628', '#3f2a1c'], stripe: '#42464a' },
  },
  {
    id: 'dex_rivet', name: 'Dex Rivet', rank: 'Rookie',
    carId: 'starter_hatch', upgrades: { engine: 1 },
    reactionMs: 680, reactionSpreadMs: 140, shiftRpm: 6900, nitrousBursts: 0,
    payoutMultiplier: 1.1, reputation: 6,
    livery: { id: 'primer', paint: ['#d7dbd2', '#a3a99c', '#757c70', '#4d534a', '#2e322c'], stripe: '#e58828' },
  },
  {
    id: 'mags_ferro', name: 'Mags Ferro', rank: 'Rookie',
    carId: 'starter_hatch', upgrades: { engine: 1, traction: 1 },
    reactionMs: 600, reactionSpreadMs: 130, shiftRpm: 7100, nitrousBursts: 1,
    payoutMultiplier: 1.25, reputation: 8,
    livery: { id: 'teal', paint: ['#c4f5ee', '#5cc4b8', '#2b8c84', '#1c5f5c', '#113b3b'], stripe: '#f5d94f' },
  },
  {
    id: 'nico_brandt', name: 'Nico Brandt', rank: 'Club',
    carId: 'starter_hatch', upgrades: { engine: 2, traction: 2, transmission: 1, aerodynamics: 1 },
    reactionMs: 560, reactionSpreadMs: 120, shiftRpm: 7200, nitrousBursts: 1,
    payoutMultiplier: 1.5, reputation: 10,
    livery: { id: 'ember', paint: ['#ffdcae', '#f5a04a', '#d8731c', '#964a10', '#57290b'], stripe: '#1b1d20' },
  },
  {
    id: 'queenie_sharp', name: 'Queenie Sharp', rank: 'Club',
    carId: 'bolt_coupe', upgrades: {},
    reactionMs: 540, reactionSpreadMs: 110, shiftRpm: 7200, nitrousBursts: 1,
    payoutMultiplier: 1.6, reputation: 12,
    livery: { id: 'rose', paint: ['#ffd3e2', '#e87ba2', '#b84a76', '#7d2d50', '#4a1a32'], stripe: '#e3e8ec' },
  },
  {
    id: 'greta_volt', name: 'Greta Volt', rank: 'Club',
    carId: 'bolt_coupe', upgrades: { engine: 1, traction: 1 },
    reactionMs: 490, reactionSpreadMs: 100, shiftRpm: 7400, nitrousBursts: 2,
    payoutMultiplier: 1.8, reputation: 15,
    livery: { id: 'hazard', paint: ['#fff3b0', '#f5d94f', '#d9ae1f', '#97740f', '#57430f'], stripe: '#1b1d20' },
  },
  {
    id: 'otto_krank', name: 'Otto Krank', rank: 'Pro',
    carId: 'bolt_coupe', upgrades: { engine: 1, traction: 1, transmission: 1, nitrous: 1, aerodynamics: 1 },
    reactionMs: 450, reactionSpreadMs: 90, shiftRpm: 7500, nitrousBursts: 3,
    payoutMultiplier: 2, reputation: 20,
    livery: { id: 'slate', paint: ['#cfdbe6', '#8497a8', '#586a7b', '#394754', '#222c36'], stripe: '#d83a3a' },
  },
  {
    id: 'vera_blitz', name: 'Vera Blitz', rank: 'Pro',
    carId: 'bolt_coupe', upgrades: { engine: 2, traction: 1, transmission: 1, nitrous: 1, aerodynamics: 1 },
    reactionMs: 420, reactionSpreadMs: 80, shiftRpm: 7600, nitrousBursts: 3,
    payoutMultiplier: 2.25, reputation: 24,
    livery: { id: 'lime', paint: ['#efffb8', '#b9de4a', '#85ab24', '#587415', '#34460d'], stripe: '#1b1d20' },
  },
  {
    id: 'iron_tanaka', name: 'Iron Tanaka', rank: 'Pro',
    carId: 'bolt_coupe', upgrades: { engine: 2, traction: 2, transmission: 2, nitrous: 1, aerodynamics: 1 },
    reactionMs: 380, reactionSpreadMs: 70, shiftRpm: 7600, nitrousBursts: 3,
    payoutMultiplier: 2.5, reputation: 30,
    livery: { id: 'viridian', paint: ['#c8f5cf', '#62c27a', '#2f8a52', '#1f5c3b', '#123826'], stripe: '#e3e8ec' },
  },
  {
    id: 'baron_sludge', name: 'Baron Sludge', rank: 'Champion',
    carId: 'night_stallion', upgrades: { engine: 1 },
    reactionMs: 360, reactionSpreadMs: 65, shiftRpm: 7600, nitrousBursts: 3,
    payoutMultiplier: 3, reputation: 40,
    livery: { id: 'tar', paint: ['#8a8f94', '#54595e', '#34383c', '#212427', '#131517'], stripe: '#f5d94f' },
  },
  {
    id: 'silk_marchetti', name: 'Silk Marchetti', rank: 'Champion',
    carId: 'night_stallion', upgrades: { engine: 1, traction: 1, transmission: 1, nitrous: 1, aerodynamics: 1 },
    reactionMs: 330, reactionSpreadMs: 55, shiftRpm: 7650, nitrousBursts: 4,
    payoutMultiplier: 3.5, reputation: 50,
    livery: { id: 'claret', paint: ['#f2b8b0', '#b8484e', '#862a38', '#591b28', '#34101a'], stripe: '#f7e6a6' },
  },
  {
    id: 'duchess_krane', name: 'Duchess Krane', rank: 'Champion',
    carId: 'night_stallion', upgrades: { engine: 2, traction: 2, transmission: 2, nitrous: 2, aerodynamics: 2 },
    reactionMs: 300, reactionSpreadMs: 50, shiftRpm: 7650, nitrousBursts: 4,
    payoutMultiplier: 4, reputation: 75,
    livery: { id: 'bone', paint: ['#ffffff', '#e3e8ec', '#b4bcc4', '#7a838c', '#474e55'], stripe: '#d83a3a' },
  },
]
