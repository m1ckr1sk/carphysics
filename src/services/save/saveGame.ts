import { carCatalogById, starterCarId, type CarId } from '../../data/cars/cars.js'
import { opponentCatalog } from '../../data/opponents/opponents.js'
import { UPGRADE_CATEGORIES, upgradeCatalog } from '../../data/upgrades/upgrades.js'
import type { UpgradeLevels } from '../../game/upgrades/tuning.js'

/** The order the sound button steps through. */
export const AUDIO_MODES = ['all', 'effects', 'off'] as const
export type AudioMode = (typeof AUDIO_MODES)[number]

export const SAVE_KEY = 'drag-dominion.save'
export const DAMAGED_SAVE_KEY = `${SAVE_KEY}.damaged`
export const SAVE_VERSION = 1

export interface PlayerSave {
  cash: number
  reputation: number
  wins: number
  losses: number
}

export interface GarageSave {
  ownedCarIds: readonly CarId[]
  selectedCarId: CarId
  upgradeLevels: Partial<Record<CarId, UpgradeLevels>>
  nitrousCharge: Partial<Record<CarId, number>>
}

export interface LeagueSave {
  beatenRivalIds: readonly string[]
}

export interface AudioSave {
  mode: AudioMode
}

export interface SaveData {
  player: PlayerSave
  garage: GarageSave
  league: LeagueSave
  audio: AudioSave
}

/** 'newer' means a later release wrote the save, so this one must not overwrite it. */
export type LoadResult =
  | { status: 'loaded'; data: SaveData }
  | { status: 'damaged' | 'newer' }

type JsonObject = Record<string, unknown>

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isCarId = (value: unknown): value is CarId =>
  typeof value === 'string' && Object.hasOwn(carCatalogById, value)

const readCount = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : fallback

export const serializeSave = ({ player, garage, league, audio }: SaveData): string =>
  JSON.stringify({
    version: SAVE_VERSION,
    player: { cash: player.cash, reputation: player.reputation, wins: player.wins, losses: player.losses },
    garage: {
      ownedCarIds: garage.ownedCarIds,
      selectedCarId: garage.selectedCarId,
      upgradeLevels: garage.upgradeLevels,
      nitrousCharge: garage.nitrousCharge,
    },
    league: { beatenRivalIds: league.beatenRivalIds },
    audio: { mode: audio.mode },
  })

const readPlayer = (raw: JsonObject, defaults: PlayerSave): PlayerSave => ({
  cash: readCount(raw.cash, defaults.cash),
  reputation: readCount(raw.reputation, defaults.reputation),
  wins: readCount(raw.wins, defaults.wins),
  losses: readCount(raw.losses, defaults.losses),
})

const readFraction = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 1

const readUpgradeLevels = (raw: unknown): UpgradeLevels => {
  if (!isObject(raw)) return {}
  const entries = UPGRADE_CATEGORIES.map(
    (category) => [category, Math.min(readCount(raw[category], 0), upgradeCatalog[category].length)] as const,
  )
  return Object.fromEntries(entries.filter(([, level]) => level > 0))
}

const readGarage = (raw: unknown, defaults: GarageSave): GarageSave => {
  if (!isObject(raw) || !Array.isArray(raw.ownedCarIds)) return defaults
  const ownedCarIds = [...new Set([starterCarId, ...raw.ownedCarIds.filter(isCarId)])]
  const selectedCarId =
    isCarId(raw.selectedCarId) && ownedCarIds.includes(raw.selectedCarId) ? raw.selectedCarId : starterCarId
  // Saves made before upgrades existed have none fitted.
  const savedLevels = isObject(raw.upgradeLevels) ? raw.upgradeLevels : {}
  const upgradeLevels = Object.fromEntries(ownedCarIds.map((id) => [id, readUpgradeLevels(savedLevels[id])]))
  // Saves made before nitrous cost money have full bottles.
  const savedCharge = isObject(raw.nitrousCharge) ? raw.nitrousCharge : {}
  const nitrousCharge = Object.fromEntries(ownedCarIds.map((id) => [id, readFraction(savedCharge[id])]))
  return { ownedCarIds, selectedCarId, upgradeLevels, nitrousCharge }
}

/** Saves made before the ladder existed have no league section, so they start at the bottom. */
const readLeague = (raw: unknown, defaults: LeagueSave): LeagueSave => {
  if (!isObject(raw) || !Array.isArray(raw.beatenRivalIds)) return defaults
  const savedIds: unknown[] = raw.beatenRivalIds
  return { beatenRivalIds: opponentCatalog.map(({ id }) => id).filter((id) => savedIds.includes(id)) }
}

const readAudio = (raw: unknown, defaults: AudioSave): AudioSave => ({
  mode: AUDIO_MODES.find((mode) => isObject(raw) && raw.mode === mode) ?? defaults.mode,
})

/** Reads a save defensively: one bad field falls back to its default instead of losing the rest. */
export const parseSave = (text: string, defaults: SaveData): LoadResult => {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { status: 'damaged' }
  }
  if (!isObject(raw) || typeof raw.version !== 'number') return { status: 'damaged' }
  if (raw.version > SAVE_VERSION) return { status: 'newer' }
  // Migrations from older versions go here when SAVE_VERSION increases.
  if (raw.version !== SAVE_VERSION || !isObject(raw.player)) return { status: 'damaged' }

  return {
    status: 'loaded',
    data: {
      player: readPlayer(raw.player, defaults.player),
      garage: readGarage(raw.garage, defaults.garage),
      league: readLeague(raw.league, defaults.league),
      audio: readAudio(raw.audio, defaults.audio),
    },
  }
}
