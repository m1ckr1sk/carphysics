import { create } from 'zustand'

interface PlayerStoreState {
  cash: number
  reputation: number
  wins: number
  losses: number
  addCash: (amount: number) => void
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
  spendCash: (amount) => {
    const { cash } = get()
    if (cash < amount) {
      return false
    }

    set({ cash: cash - amount })
    return true
  },
}))
