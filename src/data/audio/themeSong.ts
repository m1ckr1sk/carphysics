/**
 * "Redline Romance": the original Drag Dominion theme. Piano house in F minor at 126 BPM.
 * Everything here is data. Notes are MIDI numbers, and a bar has 16 steps.
 */
export type Voice = 'kick' | 'clap' | 'hat' | 'openHat' | 'bass' | 'piano' | 'lead' | 'arp' | 'pad'

export interface SongEvent {
  voice: Voice
  notes: readonly number[]
  /** Length in steps. */
  length: number
  /** Loudness from 0 to 1. */
  velocity: number
}

type Phrase = readonly (readonly [step: number, note: number, length: number])[]

interface Chord {
  root: number
  voicing: readonly number[]
}

interface Section {
  bars: number
  chords: readonly Chord[]
  parts: readonly Voice[]
  /** Doubles the hook an octave down for the last chorus. */
  bigLead?: boolean
  /** Ends with a clap roll that builds into the next section. */
  buildUp?: boolean
}

export const BPM = 126
export const STEPS_PER_BAR = 16
export const STEP_SECONDS = 60 / BPM / 4

const CHORD = {
  Fm: { root: 29, voicing: [56, 60, 63, 65] },
  Db: { root: 37, voicing: [53, 56, 61, 65] },
  Ab: { root: 32, voicing: [56, 60, 63, 68] },
  Eb: { root: 27, voicing: [55, 58, 63, 67] },
  Cm: { root: 36, voicing: [55, 60, 63, 67] },
} as const satisfies Record<string, Chord>

const MAIN_CHORDS = [CHORD.Fm, CHORD.Db, CHORD.Ab, CHORD.Eb]
const BREAK_CHORDS = [CHORD.Db, CHORD.Eb, CHORD.Cm, CHORD.Fm]

/** The hook: an answer-and-call line that climbs, then comes home on the eighth bar. */
const HOOK: readonly Phrase[] = [
  [[0, 77, 2], [3, 75, 2], [6, 72, 3], [10, 75, 2], [12, 77, 3]],
  [[0, 80, 2], [3, 77, 2], [6, 73, 3], [10, 77, 2], [12, 75, 4]],
  [[0, 72, 2], [3, 75, 2], [6, 80, 3], [10, 79, 2], [12, 75, 3]],
  [[0, 70, 2], [3, 72, 2], [6, 75, 3], [10, 77, 2], [12, 79, 2], [14, 82, 2]],
  [[0, 84, 2], [3, 82, 2], [6, 80, 3], [10, 77, 2], [12, 80, 3]],
  [[0, 80, 2], [3, 77, 2], [6, 73, 3], [10, 77, 2], [12, 80, 4]],
  [[0, 79, 2], [3, 80, 2], [6, 75, 3], [10, 72, 2], [12, 75, 3]],
  [[0, 82, 2], [3, 79, 2], [6, 75, 2], [8, 77, 7]],
]

const PIANO_RHYTHMS = [[0, 3, 6, 10, 13], [0, 3, 6, 10, 12, 14]] as const
/** Step and octave shift. Notes fall between the kicks. */
const BASS_RHYTHM = [[2, 0], [3, 0], [6, 12], [10, 0], [11, 0], [14, 12]] as const
const ARP_SHAPE = [0, 2, 1, 3] as const

const GROOVE: readonly Voice[] = ['kick', 'clap', 'hat', 'openHat', 'bass']

export const SECTIONS: readonly Section[] = [
  { bars: 4, chords: MAIN_CHORDS, parts: ['kick', 'hat', 'openHat', 'piano'], buildUp: true },
  { bars: 16, chords: MAIN_CHORDS, parts: [...GROOVE, 'piano', 'lead'] },
  { bars: 8, chords: MAIN_CHORDS, parts: [...GROOVE, 'piano', 'arp'] },
  { bars: 8, chords: BREAK_CHORDS, parts: ['hat', 'pad', 'arp', 'piano'], buildUp: true },
  { bars: 16, chords: MAIN_CHORDS, parts: [...GROOVE, 'piano', 'lead', 'arp'], bigLead: true },
  { bars: 8, chords: MAIN_CHORDS, parts: [...GROOVE, 'arp', 'pad'], buildUp: true },
]

export const SONG_STEPS = SECTIONS.reduce((total, { bars }) => total + bars * STEPS_PER_BAR, 0)
/** The intro plays once, then the song loops from the first chorus. */
export const LOOP_START_STEP = (SECTIONS[0]?.bars ?? 0) * STEPS_PER_BAR

const findSection = (songStep: number): { section: Section; bar: number } | null => {
  let bar = Math.floor(songStep / STEPS_PER_BAR)
  for (const section of SECTIONS) {
    if (bar < section.bars) return { section, bar }
    bar -= section.bars
  }
  return null
}

const getDrums = (step: number, isBuildBar: boolean): readonly SongEvent[] => {
  const hit = (voice: Voice, velocity: number): SongEvent => ({ voice, notes: [], length: 1, velocity })
  const events: SongEvent[] = []
  if (step % 4 === 0) events.push(hit('kick', 1))
  if (isBuildBar ? step % 2 === 0 || step > 11 : step === 4 || step === 12) {
    events.push(hit('clap', isBuildBar ? 0.3 + step / 24 : 1))
  }
  if (step % 4 === 2) events.push(hit('openHat', 0.8))
  else events.push(hit('hat', step % 2 === 0 ? 0.6 : 0.35))
  return events
}

/** Everything that starts on one step of the song. */
export const getSongEvents = (songStep: number): readonly SongEvent[] => {
  const found = findSection(songStep)
  if (!found) return []
  const { section, bar } = found
  const step = songStep % STEPS_PER_BAR
  const chord = section.chords[bar % section.chords.length] ?? CHORD.Fm
  const isBuildBar = section.buildUp === true && bar === section.bars - 1
  const has = (voice: Voice): boolean => section.parts.includes(voice)

  const events = getDrums(step, isBuildBar).filter(({ voice }) => has(voice) || (isBuildBar && voice === 'clap'))

  const bassNote = BASS_RHYTHM.find(([at]) => at === step)
  if (has('bass') && bassNote) {
    events.push({ voice: 'bass', notes: [chord.root + bassNote[1]], length: 1.5, velocity: 0.9 })
  }
  if (has('piano') && (PIANO_RHYTHMS[bar % 2 === 0 ? 0 : 1] as readonly number[]).includes(step)) {
    events.push({ voice: 'piano', notes: chord.voicing, length: 2, velocity: step === 0 ? 1 : 0.8 })
  }
  if (has('arp')) {
    const note = chord.voicing[ARP_SHAPE[step % ARP_SHAPE.length] ?? 0] ?? chord.root
    events.push({ voice: 'arp', notes: [note + 12], length: 1, velocity: step % 4 === 0 ? 0.8 : 0.5 })
  }
  if (has('pad') && step === 0) {
    events.push({ voice: 'pad', notes: chord.voicing, length: STEPS_PER_BAR, velocity: 0.7 })
  }
  const hookNote = HOOK[bar % HOOK.length]?.find(([at]) => at === step)
  if (has('lead') && hookNote) {
    const [, note, length] = hookNote
    events.push({ voice: 'lead', notes: section.bigLead ? [note, note - 12] : [note], length, velocity: 1 })
  }
  return events
}
