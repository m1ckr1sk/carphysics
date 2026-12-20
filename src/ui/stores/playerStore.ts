import { create } from 'zustand'

interface RaceRewards {
  won: boolean
  cashWon: number
  reputationWon: number
}

interface PlayerStoreState {
  cash: number
  reputation: number
  wins: number
  losses: number
  addCash: (amount: number) => void
  /** Banks the rewards and counts the win or loss. */
  recordRace: (result: RaceRewards) => void
  /** Takes the amount and returns true, or returns false if there is not enough cash. */
  spendCash: (amount: number) => boolean
}

export const usePlayerStore = create<PlayerStoreState>((set, get) => ({
  cash: 6200,
  reputation: 15,
  wins: 12,
  losses: 4,
  addCash: (amount) => {
    set((state) => ({ cash: state.cash + amount }))
  },
  recordRace: ({ won, cashWon, reputationWon }) => {
    set(({ cash, reputation, wins, losses }) => ({
      cash: cash + cashWon,
      reputation: reputation + reputationWon,
      wins: won ? wins + 1 : wins,
      losses: won ? losses : losses + 1,
    }))
  },
  spendCash: (amount) => {
    const { cash } = get()
    if (cash < amount) {
      return false
    }

    set({ cash: cash - amount })
    return true
  },
}))
