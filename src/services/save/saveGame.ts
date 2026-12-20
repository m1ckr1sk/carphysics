import { carCatalogById, starterCarId, type CarId } from '../../data/cars/cars.js'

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
}

export interface SaveData {
  player: PlayerSave
  garage: GarageSave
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

export const serializeSave = ({ player, garage }: SaveData): string =>
  JSON.stringify({
    version: SAVE_VERSION,
    player: { cash: player.cash, reputation: player.reputation, wins: player.wins, losses: player.losses },
    garage: { ownedCarIds: garage.ownedCarIds, selectedCarId: garage.selectedCarId },
  })

const readPlayer = (raw: JsonObject, defaults: PlayerSave): PlayerSave => ({
  cash: readCount(raw.cash, defaults.cash),
  reputation: readCount(raw.reputation, defaults.reputation),
  wins: readCount(raw.wins, defaults.wins),
  losses: readCount(raw.losses, defaults.losses),
})

const readGarage = (raw: unknown, defaults: GarageSave): GarageSave => {
  if (!isObject(raw) || !Array.isArray(raw.ownedCarIds)) return defaults
  const ownedCarIds = [...new Set([starterCarId, ...raw.ownedCarIds.filter(isCarId)])]
  const selectedCarId =
    isCarId(raw.selectedCarId) && ownedCarIds.includes(raw.selectedCarId) ? raw.selectedCarId : starterCarId
  return { ownedCarIds, selectedCarId }
}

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
    data: { player: readPlayer(raw.player, defaults.player), garage: readGarage(raw.garage, defaults.garage) },
  }
}
