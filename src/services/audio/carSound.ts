import { createFilter, getNoise } from './instruments'

const SMOOTHING_SECONDS = 0.035
const FADE_SECONDS = 0.25
const DRIVE_CURVE_POINTS = 256
const LAYERS = [
  { type: 'sawtooth', ratio: 1, level: 0.5, detune: 0 },
  { type: 'square', ratio: 0.5, level: 0.4, detune: 7 },
  { type: 'sawtooth', ratio: 1.5, level: 0.18, detune: -6 },
] as const

const createDriveCurve = (): Float32Array<ArrayBuffer> => {
  const curve = new Float32Array(DRIVE_CURVE_POINTS)
  for (let i = 0; i < curve.length; i += 1) curve[i] = Math.tanh(((i / (curve.length - 1)) * 2 - 1) * 2.4)
  return curve
}

export interface CarSoundState {
  rpm: number
  isOnThrottle: boolean
  /** Tyre scrub from 0 (gripping) to 1 (spinning). */
  slip: number
}

export interface CarSound {
  update: (state: CarSoundState) => void
  stop: () => void
}

/** The engine note and tyre squeal, which run for as long as the car does. Lower pitch means a bigger engine. */
export const startCarSound = (ctx: BaseAudioContext, output: AudioNode, pitch: number): CarSound => {
  const volume = ctx.createGain()
  volume.gain.value = 0
  volume.connect(output)

  const engineLevel = ctx.createGain()
  engineLevel.gain.value = 0
  engineLevel.connect(volume)
  const muffler = createFilter(ctx, engineLevel, 'lowpass', 500, 1.5)
  const drive = ctx.createWaveShaper()
  drive.curve = createDriveCurve()
  drive.connect(muffler)
  const oscillators = LAYERS.map(({ type, level, detune }) => {
    const layer = ctx.createGain()
    layer.gain.value = level
    layer.connect(drive)
    const oscillator = ctx.createOscillator()
    oscillator.type = type
    oscillator.detune.value = detune
    oscillator.frequency.value = 30
    oscillator.connect(layer)
    oscillator.start()
    return oscillator
  })

  const squealLevel = ctx.createGain()
  squealLevel.gain.value = 0
  squealLevel.connect(volume)
  const tyre = ctx.createBufferSource()
  tyre.buffer = getNoise(ctx)
  tyre.loop = true
  // Two narrow bands make noise sound like rubber.
  tyre.connect(createFilter(ctx, squealLevel, 'bandpass', 1050, 14))
  tyre.connect(createFilter(ctx, squealLevel, 'bandpass', 1580, 18))
  tyre.start()

  volume.gain.setTargetAtTime(1, ctx.currentTime, FADE_SECONDS / 3)

  return {
    update: ({ rpm, isOnThrottle, slip }) => {
      const now = ctx.currentTime
      const hz = (rpm / 30) * pitch
      oscillators.forEach((oscillator, index) => {
        oscillator.frequency.setTargetAtTime(hz * (LAYERS[index]?.ratio ?? 1), now, SMOOTHING_SECONDS)
      })
      muffler.frequency.setTargetAtTime((isOnThrottle ? 900 : 350) + rpm * (isOnThrottle ? 0.28 : 0.08), now, SMOOTHING_SECONDS)
      engineLevel.gain.setTargetAtTime(isOnThrottle ? 0.2 : 0.11, now, SMOOTHING_SECONDS)
      squealLevel.gain.setTargetAtTime(slip * 1.1, now, 0.05)
    },
    stop: () => {
      const now = ctx.currentTime
      volume.gain.cancelScheduledValues(now)
      volume.gain.setTargetAtTime(0, now, FADE_SECONDS / 3)
      for (const source of [...oscillators, tyre]) source.stop(now + FADE_SECONDS * 2)
      oscillators[0]?.addEventListener('ended', () => volume.disconnect())
    },
  }
}
