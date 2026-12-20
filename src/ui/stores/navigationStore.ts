import { create } from 'zustand'

import type { ScreenId } from '../../data/screens/screenConfig'

interface NavigationStoreState {
  currentScreen: ScreenId
  setCurrentScreen: (screenId: ScreenId) => void
}

export const useNavigationStore = create<NavigationStoreState>((set) => ({
  currentScreen: 'home',
  setCurrentScreen: (screenId) => {
    set({ currentScreen: screenId })
  },
}))
