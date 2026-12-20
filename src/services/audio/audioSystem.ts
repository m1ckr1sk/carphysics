import type { SoundId } from '../../game/race/raceSounds'

import { startCarSound, type CarSound } from './carSound'
import { createMusicPlayer } from './music'
import { playEffect } from './soundEffects'

const MASTER_LEVEL = 0.8
const MUSIC_LEVEL = 0.5
const EFFECTS_LEVEL = 0.75
/** The engine never stops, so it sits below the sounds that tell the player something. */
export const CAR_LEVEL = 0.5
const FADE_SECONDS = 0.12

export interface AudioSystem {
  /** Browsers only allow sound after the player has tapped or pressed something. */
  unlock: () => void
  suspend: () => void
  setMusic: (isOn: boolean) => void
  setEffects: (isOn: boolean) => void
  /** Share of normal music volume, so the race can sit on top of it. */
  setMusicLevel: (share: number) => void
  play: (id: SoundId) => void
  startCar: (pitch: number) => CarSound
}

export const createMasterOutput = (ctx: BaseAudioContext): GainNode => {
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -8
  limiter.knee.value = 4
  limiter.ratio.value = 14
  limiter.attack.value = 0.002
  limiter.release.value = 0.12
  limiter.connect(ctx.destination)
  const master = ctx.createGain()
  master.gain.value = MASTER_LEVEL
  master.connect(limiter)
  return master
}

/** Every sound is synthesised, so there are no audio files to download. */
export const createAudioSystem = (): AudioSystem => {
  const ctx = new AudioContext({ latencyHint: 'interactive' })
  const master = createMasterOutput(ctx)
  const createBus = (): GainNode => {
    const bus = ctx.createGain()
    bus.gain.value = 0
    bus.connect(master)
    return bus
  }
  const musicBus = createBus()
  const effectsBus = createBus()
  const carBus = ctx.createGain()
  carBus.gain.value = CAR_LEVEL
  carBus.connect(effectsBus)
  const music = createMusicPlayer(ctx, musicBus)
  let isMusicOn = false
  let musicShare = 1

  const fade = (bus: GainNode, level: number): void => {
    bus.gain.setTargetAtTime(level, ctx.currentTime, FADE_SECONDS)
  }

  return {
    unlock: () => {
      if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined)
    },
    suspend: () => {
      void ctx.suspend().catch(() => undefined)
    },
    setMusic: (isOn) => {
      isMusicOn = isOn
      fade(musicBus, isOn ? MUSIC_LEVEL * musicShare : 0)
      if (isOn) music.start()
      else music.stop()
    },
    setEffects: (isOn) => fade(effectsBus, isOn ? EFFECTS_LEVEL : 0),
    setMusicLevel: (share) => {
      musicShare = share
      if (isMusicOn) fade(musicBus, MUSIC_LEVEL * share)
    },
    play: (id) => {
      // Sounds queued while suspended would all play at once on resume.
      if (ctx.state === 'running') playEffect(ctx, effectsBus, id, ctx.currentTime + 0.005)
    },
    startCar: (pitch) => startCarSound(ctx, carBus, pitch),
  }
}
