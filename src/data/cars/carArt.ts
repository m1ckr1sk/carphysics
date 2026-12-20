import type { CarId } from './cars'

type ArtPoint = readonly [x: number, y: number]

export type RimStyle = 'steel' | 'spoke' | 'drag'

export interface WheelArt {
  x: number
  radius: number
  rim: RimStyle
}

/** Side-on sprite definition. The car faces right on a 112x44 grid, tyres touching y=42. */
export interface CarArt {
  /** Highlight to deep shadow. */
  paint: readonly [string, string, string, string, string]
  body: readonly ArtPoint[]
  windows: readonly (readonly ArtPoint[])[]
  wheels: readonly [rear: WheelArt, front: WheelArt]
  drivenWheel: 'rear' | 'front'
  beltline: number
  panelLines: readonly number[]
  stripe?: { color: string; y: number; height: number }
  /** Solid extras such as wings, scoops and pipes: colour, x, y, width, height. */
  parts: readonly (readonly [color: string, x: number, y: number, w: number, h: number])[]
  headlight: ArtPoint
  tailLight: ArtPoint
  exhaust: ArtPoint
  /** Where upgrade parts bolt on: top of the bonnet, rear deck under a wing, and the nose. */
  mounts: { bonnet: ArtPoint; wing: ArtPoint; nose: ArtPoint }
}

export const carArtById: Record<CarId, CarArt> = {
  starter_hatch: {
    paint: ['#ffb3a0', '#f0655a', '#d83a3a', '#9c2730', '#5c1a24'],
    body: [[10, 36], [8, 34], [8, 24], [11, 20], [17, 10], [21, 8], [48, 8], [52, 10], [63, 20], [84, 23], [90, 26], [91, 34], [89, 36]],
    windows: [
      [[20, 11], [33, 11], [33, 20], [15, 20]],
      [[36, 11], [48, 11], [58, 20], [36, 20]],
    ],
    wheels: [{ x: 24, radius: 7, rim: 'steel' }, { x: 75, radius: 7, rim: 'steel' }],
    drivenWheel: 'front',
    beltline: 23,
    panelLines: [35, 61],
    parts: [
      ['#2b2e32', 7, 31, 6, 4],
      ['#2b2e32', 85, 31, 7, 4],
      ['#2b2e32', 34, 32, 30, 2],
      ['#a8b1b9', 5, 35, 5, 2],
    ],
    headlight: [86, 26],
    tailLight: [8, 24],
    exhaust: [5, 36],
    mounts: { bonnet: [67, 20], wing: [13, 9], nose: [79, 37] },
  },
  bolt_coupe: {
    paint: ['#d5f3ff', '#6cc4f2', '#2f86c9', '#1f5590', '#16335c'],
    body: [[6, 36], [4, 33], [4, 24], [7, 21], [22, 19], [35, 11], [40, 10], [55, 10], [60, 12], [71, 20], [92, 23], [100, 28], [101, 34], [99, 37]],
    windows: [
      [[36, 13], [44, 12], [44, 20], [26, 20]],
      [[47, 12], [55, 12], [66, 20], [47, 20]],
    ],
    wheels: [{ x: 23, radius: 8, rim: 'spoke' }, { x: 82, radius: 8, rim: 'spoke' }],
    drivenWheel: 'rear',
    beltline: 23,
    panelLines: [45, 69],
    stripe: { color: '#e3e8ec', y: 29, height: 2 },
    parts: [
      ['#1f5590', 3, 16, 14, 2],
      ['#16335c', 8, 18, 3, 4],
      ['#1b1d20', 34, 35, 37, 2],
      ['#1b1d20', 94, 34, 9, 3],
      ['#a8b1b9', 1, 35, 7, 2],
      ['#e3e8ec', 1, 35, 7, 1],
    ],
    headlight: [94, 26],
    tailLight: [4, 25],
    exhaust: [1, 36],
    mounts: { bonnet: [74, 20], wing: [2, 15], nose: [91, 37] },
  },
  night_stallion: {
    paint: ['#c9c2f2', '#8377c4', '#4b4288', '#302a5c', '#1c193a'],
    body: [[6, 36], [3, 33], [3, 22], [6, 19], [25, 18], [37, 10], [42, 9], [56, 9], [60, 11], [69, 18], [98, 20], [106, 24], [108, 33], [105, 37]],
    windows: [
      [[39, 12], [46, 11], [46, 19], [29, 19]],
      [[49, 11], [56, 11], [64, 18], [64, 19], [49, 19]],
    ],
    wheels: [{ x: 22, radius: 10, rim: 'drag' }, { x: 90, radius: 8, rim: 'drag' }],
    drivenWheel: 'rear',
    beltline: 22,
    panelLines: [47, 68],
    stripe: { color: '#e58828', y: 26, height: 3 },
    parts: [
      ['#e58828', 0, 11, 16, 2],
      ['#8f4a12', 0, 13, 16, 1],
      ['#42464a', 5, 14, 2, 6],
      ['#42464a', 11, 14, 2, 5],
      ['#a8b1b9', 75, 14, 13, 5],
      ['#e3e8ec', 75, 14, 13, 1],
      ['#42464a', 78, 16, 1, 3],
      ['#42464a', 81, 16, 1, 3],
      ['#42464a', 84, 16, 1, 3],
      ['#d83a3a', 77, 11, 10, 3],
      ['#1b1d20', 86, 11, 2, 3],
      ['#a8b1b9', 37, 34, 38, 3],
      ['#e3e8ec', 37, 34, 38, 1],
      ['#1b1d20', 99, 34, 10, 3],
    ],
    headlight: [101, 24],
    tailLight: [3, 23],
    exhaust: [36, 36],
    mounts: { bonnet: [90, 19], wing: [1, 10], nose: [98, 37] },
  },
}
