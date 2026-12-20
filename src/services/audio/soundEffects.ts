import type { SoundId } from '../../game/race/raceSounds'

import { createDecay, createFilter, midiToHz, playNoise, playTone } from './instruments'

type Effect = (ctx: BaseAudioContext, output: AudioNode, time: number) => void

const playClunk: Effect = (ctx, output, time) => {
  const thud = playTone(ctx, createDecay(ctx, output, time, 0.5, 0.09), 'square', 130, time, 0.12)
  thud.frequency.exponentialRampToValueAtTime(50, time + 0.08)
  playNoise(ctx, createFilter(ctx, createDecay(ctx, output, time, 0.45, 0.05), 'bandpass', 2400, 3), time, 0.08)
}

/** The turbo letting go as the throttle snaps shut between gears. */
const playBlowOff: Effect = (ctx, output, time) => {
  const filter = createFilter(ctx, createDecay(ctx, output, time, 0.35, 0.28, 0.02), 'bandpass', 4200, 1.5)
  filter.frequency.setValueAtTime(5200, time)
  filter.frequency.exponentialRampToValueAtTime(1500, time + 0.28)
  playNoise(ctx, filter, time, 0.34)
}

/** Notes are in F minor, so effects sit in key with the theme. */
const playNotes = (
  ctx: BaseAudioContext, output: AudioNode, time: number, notes: readonly number[],
  { gap, seconds, level, type = 'square' }: { gap: number; seconds: number; level: number; type?: OscillatorType },
): void => {
  notes.forEach((note, index) => {
    const at = time + index * gap
    playTone(ctx, createDecay(ctx, output, at, level, seconds), type, midiToHz(note), at, seconds + 0.03)
  })
}

const playShift = (notes: readonly number[], isClean: boolean): Effect => (ctx, output, time) => {
  playClunk(ctx, output, time)
  if (isClean) playBlowOff(ctx, output, time + 0.03)
  playNotes(ctx, output, time + 0.04, notes, {
    gap: 0.07, seconds: isClean ? 0.22 : 0.16, level: isClean ? 0.2 : 0.36, type: isClean ? 'square' : 'sawtooth',
  })
}

const EFFECTS: Record<SoundId, Effect> = {
  // A relay closing.
  click: (ctx, output, time) => {
    playTone(ctx, createDecay(ctx, output, time, 0.4, 0.025), 'square', 1400, time, 0.04)
    playNoise(ctx, createFilter(ctx, createDecay(ctx, output, time + 0.03, 0.7, 0.03), 'bandpass', 3000, 4), time + 0.03, 0.05)
  },
  lightOn: (ctx, output, time) => playNotes(ctx, output, time, [65], { gap: 0, seconds: 0.28, level: 0.5 }),
  lightGo: (ctx, output, time) => playNotes(ctx, output, time, [77, 84], { gap: 0, seconds: 0.6, level: 0.32 }),
  'shift-perfect': playShift([77, 80, 84, 89], true),
  'shift-good': playShift([77, 80], true),
  'shift-early': playShift([48, 46], false),
  'shift-late': playShift([46, 41], false),
  nitrous: (ctx, output, time) => {
    const filter = createFilter(ctx, createDecay(ctx, output, time, 0.6, 0.9, 0.04), 'bandpass', 900, 0.8)
    filter.frequency.setValueAtTime(900, time)
    filter.frequency.exponentialRampToValueAtTime(6500, time + 0.35)
    filter.frequency.exponentialRampToValueAtTime(1800, time + 0.95)
    playNoise(ctx, filter, time, 1)
    const roar = playTone(ctx, createDecay(ctx, output, time, 0.25, 0.7, 0.05), 'sawtooth', 60, time, 0.8)
    roar.frequency.exponentialRampToValueAtTime(190, time + 0.4)
  },
  win: (ctx, output, time) => {
    playNotes(ctx, output, time, [68, 72, 75, 80, 84], { gap: 0.11, seconds: 0.3, level: 0.2 })
    playNotes(ctx, output, time + 0.6, [68, 75, 80, 84], { gap: 0, seconds: 1.1, level: 0.13 })
  },
  lose: (ctx, output, time) =>
    playNotes(ctx, output, time, [65, 63, 60, 56, 53], { gap: 0.17, seconds: 0.4, level: 0.22, type: 'triangle' }),
  // A till drawer, then the keys.
  purchase: (ctx, output, time) => {
    playClunk(ctx, output, time)
    playNotes(ctx, output, time + 0.1, [89, 96], { gap: 0.08, seconds: 0.7, level: 0.16 })
    playNotes(ctx, output, time + 0.35, [68, 72, 75, 80], { gap: 0.09, seconds: 0.35, level: 0.16 })
  },
}

export const playEffect = (ctx: BaseAudioContext, output: AudioNode, id: SoundId, time: number): void => {
  EFFECTS[id](ctx, output, time)
}
