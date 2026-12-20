import {
  DAMAGED_SAVE_KEY,
  parseSave,
  SAVE_KEY,
  serializeSave,
  type SaveData,
} from '../../services/save/saveGame.js'

import { useAudioStore } from './audioStore.js'
import { useGarageStore } from './garageStore.js'
import { useLeagueStore } from './leagueStore.js'
import { usePlayerStore } from './playerStore.js'

export type SaveStorage = Pick<Storage, 'getItem' | 'setItem'>

export interface Persistence {
  /** Applies a save written elsewhere, such as by another tab. */
  reload: () => void
  stop: () => void
}

const captureSave = (): SaveData => ({
  player: usePlayerStore.getState(),
  garage: useGarageStore.getState(),
  league: useLeagueStore.getState(),
  audio: useAudioStore.getState(),
})

/** Restores the saved game, then saves again whenever progress changes. */
export const startPersistence = (storage: SaveStorage): Persistence => {
  let lastSaved: string | null = null
  let canSave = true
  let isLoading = false

  const load = (): void => {
    const text = storage.getItem(SAVE_KEY)
    if (text === null) return
    const result = parseSave(text, captureSave())
    if (result.status === 'loaded') {
      lastSaved = serializeSave(result.data)
      usePlayerStore.setState(result.data.player)
      useGarageStore.setState(result.data.garage)
      useLeagueStore.setState(result.data.league)
      useAudioStore.setState(result.data.audio)
    } else if (result.status === 'newer') {
      canSave = false
      console.warn('This save is from a newer version of the game. Progress will not be saved.')
    } else {
      storage.setItem(DAMAGED_SAVE_KEY, text)
      console.warn(`The save could not be read. A copy was kept under "${DAMAGED_SAVE_KEY}".`)
    }
  }

  const save = (): void => {
    if (!canSave || isLoading) return
    const text = serializeSave(captureSave())
    if (text === lastSaved) return
    try {
      storage.setItem(SAVE_KEY, text)
      lastSaved = text
    } catch (error) {
      console.warn('Progress could not be saved.', error)
    }
  }

  // Never write over a save that could not be read or backed up.
  const safeLoad = (): void => {
    // The stores update one at a time, so hold saves until both are in step.
    isLoading = true
    try {
      load()
    } catch (error) {
      canSave = false
      console.warn('Saving is unavailable in this browser.', error)
    } finally {
      isLoading = false
    }
  }

  safeLoad()
  const unsubscribers = [
    usePlayerStore.subscribe(save),
    useGarageStore.subscribe(save),
    useLeagueStore.subscribe(save),
    useAudioStore.subscribe(save),
  ]
  return {
    reload: safeLoad,
    stop: () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe())
    },
  }
}
