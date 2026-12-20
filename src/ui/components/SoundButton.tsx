import type { AudioMode } from '../../services/save/saveGame'
import { drawSoundIcon, SOUND_ICON_ART_SIZE } from '../art/instruments'
import { useAudioStore } from '../stores/audioStore'

import { PixelCanvas } from './PixelCanvas'

const LABELS: Record<AudioMode, string> = {
  all: 'Sound: music and effects',
  effects: 'Sound: effects only',
  off: 'Sound: off',
}

export const SoundButton = () => {
  const mode = useAudioStore((state) => state.mode)
  const cycleMode = useAudioStore((state) => state.cycleMode)
  return (
    <button type="button" className="sound-button" aria-label={LABELS[mode]} title={`${LABELS[mode]} (M)`} onClick={cycleMode}>
      <PixelCanvas
        className="sound-button__icon"
        artHeight={SOUND_ICON_ART_SIZE}
        paint={(ctx) => drawSoundIcon(ctx, mode)}
      />
    </button>
  )
}
