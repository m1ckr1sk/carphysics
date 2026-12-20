import { carCatalogById } from '../../data/cars/cars'
import { detectRaceSounds } from '../../game/race/raceSounds'
import { countStages } from '../../game/upgrades/tuning'
import { createAudioSystem, type AudioSystem } from '../../services/audio/audioSystem'
import type { CarSound } from '../../services/audio/carSound'
import { useAudioStore } from '../stores/audioStore'
import { useGarageStore } from '../stores/garageStore'
import { useRaceStore } from '../stores/raceStore'

const RACE_MUSIC_SHARE = 0.55
const RESULT_MUSIC_SHARE = 0.35
const PITCH_DROP_PER_TIER = 0.14
const LAUNCH_SLIP = 0.3
const LAUNCH_SLIP_KPH = 45
const MUTE_KEY = 'KeyM'

const countFittedStages = ({ upgradeLevels }: ReturnType<typeof useGarageStore.getState>): number =>
  Object.values(upgradeLevels).reduce((total, levels) => total + countStages(levels), 0)

type RaceState = ReturnType<typeof useRaceStore.getState>

const getSlip = ({ telemetry, status, throttlePressed }: RaceState): number => {
  if (telemetry.wheelspin) return 1
  const isLaunching = status === 'running' && throttlePressed && telemetry.speedKph < LAUNCH_SLIP_KPH
  return isLaunching ? LAUNCH_SLIP * (1 - telemetry.speedKph / LAUNCH_SLIP_KPH) : 0
}

const followRace = (audio: AudioSystem): void => {
  let car: CarSound | null = null

  useRaceStore.subscribe((after, before) => {
    detectRaceSounds(before, after).forEach(audio.play)

    const isDriving = after.status === 'countdown' || after.status === 'running'
    if (isDriving && !car) {
      const { tier } = carCatalogById[useGarageStore.getState().selectedCarId]
      car = audio.startCar(1 - (tier - 1) * PITCH_DROP_PER_TIER)
    }
    if (isDriving) {
      car?.update({ rpm: after.telemetry.rpm, isOnThrottle: after.throttlePressed, slip: getSlip(after) })
    } else {
      car?.stop()
      car = null
    }

    if (after.status !== before.status) {
      const share = isDriving ? RACE_MUSIC_SHARE : after.status === 'finished' ? RESULT_MUSIC_SHARE : 1
      audio.setMusicLevel(share)
    }
  })
}

const followSettings = (audio: AudioSystem): void => {
  const apply = (): void => {
    const { mode } = useAudioStore.getState()
    audio.setMusic(mode === 'all')
    audio.setEffects(mode !== 'off')
  }
  apply()
  useAudioStore.subscribe(apply)
}

/** Connects the game to its sounds. The game itself never needs to know audio exists. */
export const startAudio = (): void => {
  let audio: AudioSystem | null = null

  const wake = (): void => {
    if (!audio) {
      try {
        audio = createAudioSystem()
      } catch (error) {
        console.warn('Sound is unavailable in this browser.', error)
        stopWaiting()
        return
      }
      const system = audio
      followSettings(system)
      followRace(system)
      useGarageStore.subscribe((after, before) => {
        const hasNewCar = after.ownedCarIds.length > before.ownedCarIds.length
        const wasRefilled = Object.entries(after.nitrousCharge).some(
          ([id, charge]) => charge === 1 && (before.nitrousCharge[id as keyof typeof before.nitrousCharge] ?? 1) < 1,
        )
        if (hasNewCar || wasRefilled || countFittedStages(after) > countFittedStages(before)) system.play('purchase')
      })
    }
    audio.unlock()
  }
  const stopWaiting = (): void => {
    for (const event of ['pointerup', 'keydown', 'click']) window.removeEventListener(event, wake, true)
  }

  // Stays attached: phones can suspend sound again after a call or a locked screen.
  for (const event of ['pointerup', 'keydown', 'click']) window.addEventListener(event, wake, true)

  document.addEventListener('click', ({ target }) => {
    // Driving controls make their own noises.
    if (target instanceof Element && target.closest('button:not(.touch-button)')) audio?.play('click')
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio?.suspend()
    else audio?.unlock()
  })
  window.addEventListener('keydown', (event) => {
    if (event.code === MUTE_KEY && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
      useAudioStore.getState().cycleMode()
    }
  })
}
