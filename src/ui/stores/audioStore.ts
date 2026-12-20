import { create } from 'zustand'

import { AUDIO_MODES, type AudioMode } from '../../services/save/saveGame.js'

interface AudioStoreState {
  mode: AudioMode
  cycleMode: () => void
}

export const useAudioStore = create<AudioStoreState>((set) => ({
  mode: 'all',
  cycleMode: () => {
    set(({ mode }) => ({ mode: AUDIO_MODES[(AUDIO_MODES.indexOf(mode) + 1) % AUDIO_MODES.length] ?? 'all' }))
  },
}))
