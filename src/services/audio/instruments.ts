import type { SongEvent, Voice } from '../../data/audio/themeSong'

const NOISE_SECONDS = 2
const SILENCE = 0.0001

export const midiToHz = (note: number): number => 440 * 2 ** ((note - 69) / 12)

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>()

export const getNoise = (ctx: BaseAudioContext): AudioBuffer => {
  const cached = noiseBuffers.get(ctx)
  if (cached) return cached
  const buffer = ctx.createBuffer(1, ctx.sampleRate * NOISE_SECONDS, ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1
  noiseBuffers.set(ctx, buffer)
  return buffer
}

/** A gain that jumps up and dies away, so no sound ends in a click. */
export const createDecay = (
  ctx: BaseAudioContext, output: AudioNode, time: number, level: number, seconds: number, attack = 0.002,
): GainNode => {
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(SILENCE, time)
  gain.gain.exponentialRampToValueAtTime(Math.max(SILENCE, level), time + attack)
  gain.gain.exponentialRampToValueAtTime(SILENCE, time + attack + seconds)
  gain.connect(output)
  return gain
}

export const createFilter = (
  ctx: BaseAudioContext, output: AudioNode, type: BiquadFilterType, hz: number, q = 0.7,
): BiquadFilterNode => {
  const filter = ctx.createBiquadFilter()
  filter.type = type
  filter.frequency.value = hz
  filter.Q.value = q
  filter.connect(output)
  return filter
}

export const playTone = (
  ctx: BaseAudioContext, output: AudioNode, type: OscillatorType, hz: number, time: number, seconds: number, detune = 0,
): OscillatorNode => {
  const oscillator = ctx.createOscillator()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(hz, time)
  oscillator.detune.value = detune
  oscillator.connect(output)
  oscillator.start(time)
  oscillator.stop(time + seconds)
  return oscillator
}

export const playNoise = (ctx: BaseAudioContext, output: AudioNode, time: number, seconds: number): void => {
  const source = ctx.createBufferSource()
  source.buffer = getNoise(ctx)
  source.loop = true
  source.connect(output)
  source.start(time, Math.random())
  source.stop(time + seconds)
}

const playKick = (ctx: BaseAudioContext, output: AudioNode, time: number, velocity: number): void => {
  const body = playTone(ctx, createDecay(ctx, output, time, velocity * 0.95, 0.3), 'sine', 165, time, 0.34)
  body.frequency.exponentialRampToValueAtTime(48, time + 0.09)
  const click = createFilter(ctx, createDecay(ctx, output, time, velocity * 0.25, 0.015), 'highpass', 2000)
  playNoise(ctx, click, time, 0.03)
}

const playClap = (ctx: BaseAudioContext, output: AudioNode, time: number, velocity: number): void => {
  for (const [offset, level, seconds] of [[0, 0.35, 0.015], [0.012, 0.35, 0.015], [0.024, 0.5, 0.16]] as const) {
    const gain = createDecay(ctx, output, time + offset, velocity * level, seconds)
    playNoise(ctx, createFilter(ctx, gain, 'bandpass', 1700, 1.1), time + offset, seconds + 0.02)
  }
}

const playHat = (ctx: BaseAudioContext, output: AudioNode, time: number, velocity: number, seconds: number): void => {
  const gain = createDecay(ctx, output, time, velocity * 0.22, seconds)
  playNoise(ctx, createFilter(ctx, gain, 'highpass', 8000), time, seconds + 0.02)
}

interface TuneOptions {
  type: OscillatorType
  level: number
  seconds: number
  cutoff: number
  /** Where the filter closes to, for a plucked sound. */
  cutoffEnd: number
  detunes: readonly number[]
  attack?: number
  q?: number
}

const playTuned = (
  ctx: BaseAudioContext, output: AudioNode, time: number, notes: readonly number[],
  { type, level, seconds, cutoff, cutoffEnd, detunes, attack = 0.004, q = 1 }: TuneOptions,
): void => {
  const gain = createDecay(ctx, output, time, level, seconds, attack)
  const filter = createFilter(ctx, gain, 'lowpass', cutoff, q)
  filter.frequency.setValueAtTime(cutoff, time)
  filter.frequency.exponentialRampToValueAtTime(cutoffEnd, time + attack + seconds)
  for (const note of notes) {
    for (const detune of detunes) playTone(ctx, filter, type, midiToHz(note), time, attack + seconds + 0.02, detune)
  }
}

export interface MusicOutputs {
  drums: AudioNode
  /** Ducks under the kick for the house pump. */
  pumped: AudioNode
  /** Pumped, with echo and reverb. */
  spacious: AudioNode
}

/** Plays one song event. Works on live and offline contexts alike. */
export const playSongEvent = (
  ctx: BaseAudioContext, outputs: MusicOutputs, { voice, notes, length, velocity }: SongEvent,
  time: number, stepSeconds: number,
): void => {
  const seconds = length * stepSeconds
  const { drums, pumped, spacious } = outputs
  const players: Record<Voice, () => void> = {
    kick: () => playKick(ctx, drums, time, velocity),
    clap: () => playClap(ctx, drums, time, velocity),
    hat: () => playHat(ctx, drums, time, velocity, 0.04),
    openHat: () => playHat(ctx, drums, time, velocity, 0.16),
    bass: () => {
      const options = { level: velocity * 0.34, seconds: seconds + 0.06, cutoffEnd: 180, detunes: [0] } as const
      playTuned(ctx, pumped, time, notes, { ...options, type: 'sawtooth', cutoff: 1100, q: 4 })
      playTuned(ctx, pumped, time, notes, { ...options, type: 'triangle', cutoff: 600 })
    },
    piano: () => {
      // Bright hammer over a round body: the classic rave piano.
      playTuned(ctx, spacious, time, notes, {
        type: 'triangle', level: velocity * 0.15, seconds: seconds + 0.3, cutoff: 5200, cutoffEnd: 900, detunes: [-4, 4],
      })
      playTuned(ctx, spacious, time, notes, {
        type: 'sawtooth', level: velocity * 0.05, seconds: seconds + 0.05, cutoff: 6000, cutoffEnd: 700, detunes: [0],
      })
    },
    lead: () =>
      playTuned(ctx, spacious, time, notes, {
        type: 'sawtooth', level: velocity * 0.13, seconds: seconds + 0.12, cutoff: 5200, cutoffEnd: 1800,
        detunes: [-9, 0, 9], attack: 0.008, q: 2,
      }),
    arp: () =>
      playTuned(ctx, spacious, time, notes, {
        type: 'square', level: velocity * 0.05, seconds: seconds + 0.04, cutoff: 3200, cutoffEnd: 600, detunes: [0], q: 3,
      }),
    pad: () =>
      playTuned(ctx, spacious, time, notes, {
        type: 'sawtooth', level: velocity * 0.06, seconds, cutoff: 1400, cutoffEnd: 700, detunes: [-8, 8], attack: 0.25,
      }),
  }
  players[voice]()
}
