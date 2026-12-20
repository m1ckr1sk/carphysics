import { getSongEvents, LOOP_START_STEP, SONG_STEPS, STEP_SECONDS } from '../../data/audio/themeSong'

import { playSongEvent, type MusicOutputs } from './instruments'

const LOOK_AHEAD_SECONDS = 0.35
const TIMER_MS = 60
const PUMP_DEPTH = 0.35
const PUMP_RELEASE_SECONDS = 0.24
const ECHO_SECONDS = STEP_SECONDS * 3
const REVERB_SECONDS = 1.4

const createReverb = (ctx: BaseAudioContext): ConvolverNode => {
  const length = Math.floor(ctx.sampleRate * REVERB_SECONDS)
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let channel = 0; channel < 2; channel += 1) {
    const samples = impulse.getChannelData(channel)
    for (let i = 0; i < length; i += 1) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3
  }
  const reverb = ctx.createConvolver()
  reverb.buffer = impulse
  return reverb
}

const createLevel = (ctx: BaseAudioContext, level: number, output: AudioNode): GainNode => {
  const gain = ctx.createGain()
  gain.gain.value = level
  gain.connect(output)
  return gain
}

export interface MusicRig {
  playStep: (songStep: number, time: number) => void
}

/** Builds the mixing desk for the theme. Takes any context, so it can be rendered offline for checks. */
export const createMusicRig = (ctx: BaseAudioContext, output: AudioNode): MusicRig => {
  const pump = createLevel(ctx, 1, output)
  const spacious = createLevel(ctx, 1, pump)

  const reverb = createReverb(ctx)
  const reverbSend = createLevel(ctx, 0.2, reverb)
  spacious.connect(reverbSend)
  reverb.connect(pump)

  const echo = ctx.createDelay(1)
  echo.delayTime.value = ECHO_SECONDS
  const echoSend = createLevel(ctx, 0.22, echo)
  spacious.connect(echoSend)
  echo.connect(createLevel(ctx, 0.35, echo))
  echo.connect(pump)

  const outputs: MusicOutputs = { drums: output, pumped: pump, spacious }

  return {
    playStep: (songStep, time) => {
      for (const event of getSongEvents(songStep)) {
        if (event.voice === 'kick') {
          pump.gain.setValueAtTime(PUMP_DEPTH, time)
          pump.gain.linearRampToValueAtTime(1, time + PUMP_RELEASE_SECONDS)
        }
        playSongEvent(ctx, outputs, event, time, STEP_SECONDS)
      }
    },
  }
}

export interface MusicPlayer {
  start: () => void
  stop: () => void
}

export const createMusicPlayer = (ctx: AudioContext, output: AudioNode): MusicPlayer => {
  const rig = createMusicRig(ctx, output)
  let timer: ReturnType<typeof setInterval> | null = null
  let songStep = 0
  let nextTime = 0

  const schedule = (): void => {
    // After a stall, carry on from now instead of rushing through the missed notes.
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05
    while (nextTime < ctx.currentTime + LOOK_AHEAD_SECONDS) {
      rig.playStep(songStep, nextTime)
      nextTime += STEP_SECONDS
      songStep = songStep + 1 >= SONG_STEPS ? LOOP_START_STEP : songStep + 1
    }
  }

  return {
    start: () => {
      if (timer !== null) return
      nextTime = ctx.currentTime + 0.1
      schedule()
      timer = setInterval(schedule, TIMER_MS)
    },
    stop: () => {
      if (timer === null) return
      clearInterval(timer)
      timer = null
      songStep = 0
    },
  }
}
