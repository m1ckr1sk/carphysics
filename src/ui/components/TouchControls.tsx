import { useCallback, useEffect, useMemo, useRef } from 'react'

import type { TouchControlConfig, TouchControlId } from '../../data/screens/screenConfig'
import type { RaceStatus } from '../../game/race/types'
import { canBoost } from '../../game/race/nitrous'

import { useRaceKeys } from './useRaceKeys'


type InputSource = 'pointer' | 'keyboard'

interface TouchControlsProps {
  controls: readonly TouchControlConfig[]
  raceStatus: RaceStatus
  throttlePressed: boolean
  nitrousCharge: number
  onThrottleChange: (isPressed: boolean) => void
  onShift: () => void
  onNitrous: () => void
}

export const TouchControls = ({
  controls,
  raceStatus,
  throttlePressed,
  nitrousCharge,
  onThrottleChange,
  onShift,
  onNitrous,
}: TouchControlsProps) => {
  // The throttle stays live during the countdown so an early press can be called out.
  const enabledControls = useMemo(
    () =>
      controls.filter(
        ({ id }) => raceStatus === 'running' || (raceStatus === 'countdown' && id === 'throttle'),
      ),
    [controls, raceStatus],
  )

  // The throttle stays open until every input holding it lets go.
  const throttleSources = useRef(new Set<InputSource>())

  const holdThrottle = useCallback(
    (source: InputSource) => {
      if (throttleSources.current.has(source)) return
      throttleSources.current.add(source)
      onThrottleChange(true)
    },
    [onThrottleChange],
  )

  const releaseThrottle = useCallback(
    (source: InputSource) => {
      if (throttleSources.current.delete(source) && throttleSources.current.size === 0) {
        onThrottleChange(false)
      }
    },
    [onThrottleChange],
  )

  useEffect(() => {
    const sources = throttleSources.current
    const releaseAll = (): void => {
      sources.clear()
      onThrottleChange(false)
    }
    window.addEventListener('blur', releaseAll)
    return () => {
      window.removeEventListener('blur', releaseAll)
      releaseAll()
    }
  }, [onThrottleChange])

  const handleKeyPress = useCallback(
    (control: TouchControlId) => {
      if (control === 'throttle') holdThrottle('keyboard')
      else if (control === 'shift') onShift()
      else onNitrous()
    },
    [holdThrottle, onNitrous, onShift],
  )
  const handleKeyRelease = useCallback(
    (control: TouchControlId) => {
      if (control === 'throttle') releaseThrottle('keyboard')
    },
    [releaseThrottle],
  )
  useRaceKeys(enabledControls, { onPress: handleKeyPress, onRelease: handleKeyRelease })

  const renderHint = (control: TouchControlConfig, hint: string) => (
    <small>
      {hint}
      <kbd>{control.keyLabel}</kbd>
    </small>
  )
  const leftControls = controls.filter((control) => control.side === 'left')
  const rightControls = controls.filter((control) => control.side === 'right')

  return (
    <div className="touch-controls" aria-label="Race touch controls">
      <div className="touch-controls__column touch-controls__column--left">
        {leftControls.map((control) => (
          <button
            key={control.id}
            type="button"
            disabled={!enabledControls.includes(control)}
            className={`touch-button touch-button--${control.id} ${throttlePressed ? 'touch-button--active' : ''}`}
            onPointerDown={(event) => {
              event.preventDefault()
              holdThrottle('pointer')
            }}
            onPointerUp={() => releaseThrottle('pointer')}
            onPointerCancel={() => releaseThrottle('pointer')}
            onPointerLeave={() => releaseThrottle('pointer')}
          >
            <span>{control.label}</span>
            {renderHint(control, 'Hold')}
          </button>
        ))}
      </div>

      <div className="touch-controls__column touch-controls__column--right">
        {rightControls.map((control) => {
          const isNitrous = control.id === 'nitrous'
          return (
            <button
              key={control.id}
              type="button"
              disabled={!enabledControls.includes(control) || (isNitrous && !canBoost(nitrousCharge))}
              className={`touch-button touch-button--${control.id}`}
              onClick={isNitrous ? onNitrous : onShift}
            >
              <span>{control.label}</span>
              {renderHint(control, isNitrous ? `${Math.round(nitrousCharge * 100)}%` : 'Tap')}
            </button>
          )
        })}
      </div>
    </div>
  )
}
