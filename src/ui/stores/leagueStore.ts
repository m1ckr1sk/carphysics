import { create } from 'zustand'

import { getLadder, getPromotion, type Promotion } from '../../game/league/ladder.js'

interface LeagueStoreState {
  beatenRivalIds: readonly string[]
  /** A rival chosen by the player, or null to face the next one up the ladder. */
  pickedRivalId: string | null
  pickRival: (id: string) => void
  /** Records a win and returns what it earned, or null for a rival already beaten. */
  recordWin: (id: string) => Promotion | null
}

export const useLeagueStore = create<LeagueStoreState>((set, get) => ({
  beatenRivalIds: [],
  pickedRivalId: null,
  pickRival: (id) => {
    const rung = getLadder(get().beatenRivalIds).find(({ opponent }) => opponent.id === id)
    if (rung && rung.state !== 'locked') {
      set({ pickedRivalId: id })
    }
  },
  recordWin: (id) => {
    const { beatenRivalIds } = get()
    const promotion = getPromotion(beatenRivalIds, id)
    if (promotion) {
      set({ beatenRivalIds: [...beatenRivalIds, id], pickedRivalId: null })
    }
    return promotion
  },
}))
