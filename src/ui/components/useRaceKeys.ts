import { useEffect } from 'react'

import type { TouchControlConfig, TouchControlId } from '../../data/screens/screenConfig'

interface RaceKeyHandlers {
  onPress: (control: TouchControlId) => void
  onRelease: (control: TouchControlId) => void
}

/** Keyboard driving for the controls that are currently live. Holding and tapping work together, which a single mouse pointer cannot do. */
export const useRaceKeys = (
  controls: readonly TouchControlConfig[],
  { onPress, onRelease }: RaceKeyHandlers,
): void => {
  useEffect(() => {
    const findControl = (code: string): TouchControlConfig | undefined =>
      controls.find((control) => control.keyCodes.includes(code))

    const handleKeyDown = (event: KeyboardEvent): void => {
      const control = findControl(event.code)
      if (!control || event.ctrlKey || event.metaKey || event.altKey) return
      event.preventDefault()
      // Auto-repeat may start a hold but never repeats a tap.
      if (control.mode === 'tap' && event.repeat) return
      onPress(control.id)
    }
    const handleKeyUp = (event: KeyboardEvent): void => {
      const control = findControl(event.code)
      if (control) onRelease(control.id)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [controls, onPress, onRelease])
}
