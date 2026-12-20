import type { ForegroundKind, Landmark, SkylineKind, TrackArt, Weather } from '../../data/tracks/trackArt'

import { PALETTE } from './palette'
import { dither, GLYPH_ADVANCE, line, makeLayer, noise, rect, text, type Ctx } from './pixel'

export const SKYLINE_HEIGHT = 84
export const MIDGROUND_HEIGHT = 80
export const POLE_HEIGHT = 100
export const BARRIER_HEIGHT = 16
export const TRACK_HEIGHT = 64
export const FOREGROUND_HEIGHT = 22

const MIDGROUND_WIDTH = 620
const SKYLINE_WIDTH = 480
const FOREGROUND_WIDTH = 420

export const paintSky = (width: number, horizon: number, { sky, stars }: TrackArt): HTMLCanvasElement =>
  makeLayer(width, horizon, (ctx) => {
    const band = horizon / sky.length
    sky.forEach((color, index) => {
      rect(ctx, color, 0, Math.floor(index * band), width, Math.ceil(band) + 1)
      const next = sky[index + 1]
      if (next) dither(ctx, next, 0, Math.floor(index * band), width, Math.ceil(band), (_, y) => y / band)
    })
    if (!stars) return
    for (let i = 0; i < 24; i += 1) {
      rect(ctx, '#8f94b8', noise(i + 3) * width, noise(i + 40) * horizon * 0.25, 1, 1)
    }
  })

export const paintClouds = ([dark, lit, edge]: readonly [string, string, string]): HTMLCanvasElement =>
  makeLayer(520, 60, (ctx) => {
    for (let i = 0; i < 5; i += 1) {
      const x = 14 + i * 102
      const y = 14 + noise(i + 5) * 30
      const w = 46 + noise(i + 12) * 34
      rect(ctx, dark, x, y, w, 4)
      rect(ctx, dark, x + 9, y - 3, w * 0.5, 3)
      rect(ctx, lit, x + 5, y + 4, w - 14, 2)
      rect(ctx, edge, x + 12, y + 6, w - 34, 1)
    }
  })

/* Skylines: far silhouettes in one colour, with a little detail. */

const paintCitySkyline = (ctx: Ctx, color: string, detail: string): void => {
  for (let i = 0; i < 16; i += 1) {
    const h = 16 + noise(i + 21) * 26
    rect(ctx, color, i * 30, SKYLINE_HEIGHT - h, 31, h)
    if (i % 4 === 1) {
      rect(ctx, color, i * 30 + 10, 8, 7, SKYLINE_HEIGHT)
      rect(ctx, PALETTE.red, i * 30 + 10, 14, 7, 2)
      rect(ctx, '#5a4358', i * 30 + 14, 2, 14, 4)
      rect(ctx, '#5a4358', i * 30 + 20, 0, 20, 3)
    }
    for (let n = 0; n < 4; n += 1) {
      rect(ctx, detail, i * 30 + noise(i * 9 + n) * 28, SKYLINE_HEIGHT - noise(i + n * 5) * h, 1, 2)
    }
  }
  rect(ctx, color, 330, 12, 3, 72)
  rect(ctx, color, 300, 14, 66, 2)
  line(ctx, color, [331, 6], [300, 14])
  line(ctx, color, [331, 6], [365, 14])
  rect(ctx, color, 308, 16, 1, 22)
}

const paintCraneSkyline = (ctx: Ctx, color: string, detail: string): void => {
  rect(ctx, color, 0, SKYLINE_HEIGHT - 10, SKYLINE_WIDTH, 10)
  for (let i = 0; i < 5; i += 1) {
    const x = 20 + i * 96
    const top = 14 + noise(i + 3) * 14
    rect(ctx, color, x, top, 3, SKYLINE_HEIGHT - top)
    rect(ctx, color, x + 24, top, 3, SKYLINE_HEIGHT - top)
    rect(ctx, color, x - 18, top, 70, 3)
    line(ctx, color, [x + 1, top + 3], [x + 25, top + 18])
    rect(ctx, color, x + 6, top - 8, 14, 8)
    rect(ctx, detail, x + 12, top - 10, 2, 2)
    rect(ctx, detail, x + 50, top, 2, 2)
  }
}

const paintStackSkyline = (ctx: Ctx, color: string, detail: string): void => {
  rect(ctx, color, 0, SKYLINE_HEIGHT - 18, SKYLINE_WIDTH, 18)
  for (let i = 0; i < 9; i += 1) {
    const x = 10 + i * 54 + noise(i) * 20
    const top = 8 + noise(i + 7) * 30
    rect(ctx, color, x, top, 7, SKYLINE_HEIGHT - top)
    rect(ctx, detail, x, top, 7, 1)
    dither(ctx, '#5a4840', x - 8, top - 12, 24, 12, (px, py) => 0.55 * (1 - Math.abs(px - 12) / 12) * (py / 12))
  }
  for (let i = 0; i < 12; i += 1) rect(ctx, detail, noise(i + 50) * SKYLINE_WIDTH, SKYLINE_HEIGHT - 4 - noise(i) * 12, 2, 1)
}

const paintPeaks = (ctx: Ctx, color: string, detail: string, flatTops: boolean): void => {
  for (let x = 0; x < SKYLINE_WIDTH; x += 1) {
    const wave = Math.sin(x / 37) * 0.5 + Math.sin(x / 13 + 2) * 0.25 + Math.sin(x / 71 + 1) * 0.25
    const height = flatTops ? Math.min(40, 22 + wave * 26) : 30 + wave * 26
    const top = SKYLINE_HEIGHT - Math.max(8, height)
    rect(ctx, color, x, top, 1, SKYLINE_HEIGHT - top)
    if (flatTops) {
      if (height >= 40) rect(ctx, detail, x, top + 3, 1, 2)
    } else if (height > 40) {
      rect(ctx, detail, x, top, 1, Math.min(6, height - 40))
    }
  }
}

const paintTowerSkyline = (ctx: Ctx, color: string, detail: string): void => {
  for (let i = 0; i < 14; i += 1) {
    const x = i * 34 + noise(i) * 8
    const h = 30 + noise(i + 11) * 46
    rect(ctx, color, x, SKYLINE_HEIGHT - h, 24, h)
    for (let wy = SKYLINE_HEIGHT - h + 4; wy < SKYLINE_HEIGHT - 4; wy += 5) {
      for (let wx = 3; wx < 22; wx += 4) {
        if (noise(x * 3 + wy * 7 + wx) > 0.72) rect(ctx, detail, x + wx, wy, 2, 2)
      }
    }
  }
}

const SKYLINE_PAINTERS: Record<SkylineKind, (ctx: Ctx, color: string, detail: string) => void> = {
  city: paintCitySkyline,
  cranes: paintCraneSkyline,
  stacks: paintStackSkyline,
  mountains: (ctx, color, detail) => paintPeaks(ctx, color, detail, false),
  mesas: (ctx, color, detail) => paintPeaks(ctx, color, detail, true),
  towers: paintTowerSkyline,
}

export const paintSkyline = ({ skyline }: TrackArt): HTMLCanvasElement =>
  makeLayer(SKYLINE_WIDTH, SKYLINE_HEIGHT, (ctx) => SKYLINE_PAINTERS[skyline.kind](ctx, skyline.color, skyline.detail))

/* Landmarks: the midground strip of buildings and props. */

const GROUND = MIDGROUND_HEIGHT

const paintSign = (ctx: Ctx, name: string, x: number, y: number, lit: string): void => {
  const width = name.length * GLYPH_ADVANCE + 5
  rect(ctx, PALETTE.ink, x, y, width, 11)
  rect(ctx, lit, x + 1, y + 1, width - 2, 9)
  text(ctx, PALETTE.ink, name, x + 3, y + 3)
}

const paintWarehouse = (ctx: Ctx, { x, w, h, name, wall, lit }: Extract<Landmark, { kind: 'warehouse' }>): void => {
  const top = GROUND - h
  rect(ctx, PALETTE.ink, x - 1, top - 1, w + 2, h + 1)
  rect(ctx, wall, x, top, w, h)
  for (let i = 0; i < w; i += 4) rect(ctx, PALETTE.ink, x + i, top + 2, 1, h - 2)
  dither(ctx, '#1f2730', x, top, w, h, (px, py) => (px / w) * 0.3 + (py / h) * 0.35)
  for (let i = 0; i + 18 <= w; i += 18) {
    for (let n = 0; n < 8; n += 1) rect(ctx, PALETTE.steelDark, x + i + n * 2, top - n, 18 - n * 2, 1)
    rect(ctx, lit, x + i + 15, top - 4, 2, 4)
  }
  rect(ctx, PALETTE.silver, x, top, w, 1)
  paintSign(ctx, name, x + 7, top + 6, lit)
  for (let i = 8; i + 10 < w; i += 16) {
    rect(ctx, PALETTE.ink, x + i - 1, top + 22, 11, 9)
    rect(ctx, noise(x + i) > 0.35 ? PALETTE.yellow : '#2b3440', x + i, top + 23, 9, 7)
    rect(ctx, PALETTE.ink, x + i + 4, top + 23, 1, 7)
  }
}

const paintBillboard = (ctx: Ctx, { x, title, subtitle, face }: Extract<Landmark, { kind: 'billboard' }>): void => {
  rect(ctx, PALETTE.gunmetal, x + 12, 34, 3, 46)
  rect(ctx, PALETTE.gunmetal, x + 70, 34, 3, 46)
  rect(ctx, PALETTE.ink, x, 10, 86, 30)
  rect(ctx, PALETTE.silver, x + 1, 11, 84, 28)
  rect(ctx, face, x + 3, 13, 80, 24)
  const titleWidth = title.length * GLYPH_ADVANCE * 2
  text(ctx, PALETTE.yellow, title, x + 43 - titleWidth / 2 + 1, 16, Math.min(2, Math.floor(76 / titleWidth) * 2) || 1)
  text(ctx, PALETTE.chrome, subtitle, x + 43 - (subtitle.length * GLYPH_ADVANCE) / 2, 29)
}

const paintCrane = (ctx: Ctx, { x, color }: Extract<Landmark, { kind: 'crane' }>): void => {
  for (const legX of [x, x + 40]) {
    rect(ctx, PALETTE.ink, legX - 1, 16, 6, GROUND - 16)
    rect(ctx, color, legX, 16, 4, GROUND - 16)
    for (let y = 20; y < GROUND; y += 10) line(ctx, PALETTE.ink, [legX, y], [legX + 3, y + 6])
  }
  rect(ctx, PALETTE.ink, x - 20, 8, 84, 7)
  rect(ctx, color, x - 19, 9, 82, 5)
  for (let i = -16; i < 62; i += 6) rect(ctx, PALETTE.ink, x + i, 10, 1, 3)
  rect(ctx, PALETTE.ink, x + 10, 15, 16, 10)
  rect(ctx, PALETTE.steelLight, x + 11, 16, 14, 4)
  rect(ctx, PALETTE.ink, x + 56, 15, 1, 30)
  rect(ctx, PALETTE.gunmetal, x + 52, 45, 9, 4)
  rect(ctx, PALETTE.red, x + 62, 6, 2, 2)
}

const paintContainers = (ctx: Ctx, { x, colors }: Extract<Landmark, { kind: 'containers' }>): void => {
  colors.forEach((color, index) => {
    const column = index % 3
    const row = Math.floor(index / 3) + (column === 1 ? 1 : 0)
    const cx = x + column * 34
    const cy = GROUND - 12 - row * 12
    rect(ctx, PALETTE.ink, cx - 1, cy - 1, 34, 13)
    rect(ctx, color, cx, cy, 32, 11)
    for (let i = 3; i < 32; i += 3) rect(ctx, PALETTE.ink, cx + i, cy + 1, 1, 9)
    rect(ctx, PALETTE.chrome, cx, cy, 32, 1)
  })
  // Fill the gap under the raised middle column.
  rect(ctx, PALETTE.ink, x + 33, GROUND - 12, 34, 12)
  rect(ctx, colors[colors.length - 1] ?? PALETTE.steel, x + 34, GROUND - 11, 32, 11)
}

const paintChimney = (ctx: Ctx, { x, h }: Extract<Landmark, { kind: 'chimney' }>): void => {
  const top = GROUND - h
  rect(ctx, PALETTE.ink, x - 1, top, 14, h)
  rect(ctx, '#6b3a2c', x, top, 12, h)
  for (let y = top + 4; y < GROUND; y += 4) rect(ctx, '#4a281e', x, y, 12, 1)
  rect(ctx, PALETTE.gunmetal, x - 2, top, 16, 3)
  rect(ctx, PALETTE.orange, x + 1, top - 2, 10, 2)
  rect(ctx, PALETTE.yellow, x + 3, top - 3, 6, 1)
}

const paintHangar = (ctx: Ctx, { x, w, name, wall }: Extract<Landmark, { kind: 'hangar' }>): void => {
  const h = 46
  for (let i = 0; i < w; i += 1) {
    const curve = Math.sqrt(Math.max(0, 1 - ((i - w / 2) / (w / 2)) ** 2))
    const top = GROUND - 22 - curve * (h - 22)
    rect(ctx, PALETTE.ink, x + i, top - 1, 1, GROUND - top + 1)
    rect(ctx, i % 6 === 0 ? PALETTE.gunmetal : wall, x + i, top, 1, GROUND - top)
  }
  const doorWidth = w - 24
  rect(ctx, PALETTE.ink, x + 12, GROUND - 28, doorWidth, 28)
  rect(ctx, PALETTE.gunmetalDark, x + 13, GROUND - 27, doorWidth - 2, 27)
  for (let i = 0; i < doorWidth - 2; i += 10) rect(ctx, PALETTE.gunmetal, x + 13 + i, GROUND - 27, 1, 27)
  for (let i = 0; i < doorWidth - 2; i += 1) rect(ctx, i % 8 < 4 ? PALETTE.yellow : PALETTE.ink, x + 13 + i, GROUND - 30, 1, 2)
  paintSign(ctx, name, x + w / 2 - (name.length * GLYPH_ADVANCE + 5) / 2, GROUND - h + 10, PALETTE.chrome)
}

const paintControlTower = (ctx: Ctx, { x }: Extract<Landmark, { kind: 'controlTower' }>): void => {
  rect(ctx, PALETTE.ink, x - 1, 22, 14, GROUND - 22)
  rect(ctx, PALETTE.silver, x, 22, 12, GROUND - 22)
  rect(ctx, PALETTE.gunmetal, x + 9, 22, 3, GROUND - 22)
  rect(ctx, PALETTE.ink, x - 8, 8, 28, 15)
  rect(ctx, PALETTE.nitrous, x - 7, 10, 26, 8)
  for (let i = 0; i < 26; i += 5) rect(ctx, PALETTE.ink, x - 7 + i, 10, 1, 8)
  rect(ctx, PALETTE.chrome, x - 8, 18, 28, 4)
  rect(ctx, PALETTE.ink, x + 5, 0, 1, 8)
  rect(ctx, PALETTE.red, x + 4, 0, 3, 2)
}

const paintWagons = (ctx: Ctx, { x, colors }: Extract<Landmark, { kind: 'wagons' }>): void => {
  rect(ctx, PALETTE.gunmetal, x, GROUND - 3, colors.length * 48, 2)
  colors.forEach((color, index) => {
    const wx = x + index * 48
    rect(ctx, PALETTE.ink, wx - 1, GROUND - 29, 46, 23)
    rect(ctx, color, wx, GROUND - 28, 44, 20)
    for (let i = 4; i < 44; i += 5) rect(ctx, PALETTE.ink, wx + i, GROUND - 26, 1, 16)
    rect(ctx, PALETTE.chrome, wx - 1, GROUND - 31, 46, 3)
    for (const wheel of [6, 34]) {
      rect(ctx, PALETTE.ink, wx + wheel, GROUND - 7, 6, 5)
      rect(ctx, PALETTE.gunmetal, wx + wheel + 1, GROUND - 6, 4, 3)
    }
    rect(ctx, PALETTE.ink, wx + 44, GROUND - 14, 4, 2)
  })
}

const paintWaterTower = (ctx: Ctx, { x }: Extract<Landmark, { kind: 'waterTower' }>): void => {
  for (const legX of [x + 4, x + 30]) rect(ctx, PALETTE.ink, legX, 36, 3, GROUND - 36)
  line(ctx, PALETTE.ink, [x + 5, 40], [x + 31, 70])
  line(ctx, PALETTE.ink, [x + 31, 40], [x + 5, 70])
  rect(ctx, PALETTE.ink, x - 1, 12, 38, 26)
  rect(ctx, '#6b4628', x, 13, 36, 24)
  for (let i = 4; i < 36; i += 6) rect(ctx, '#4a3020', x + i, 13, 1, 24)
  rect(ctx, PALETTE.chrome, x - 2, 10, 40, 3)
  rect(ctx, PALETTE.chrome, x + 6, 7, 24, 3)
}

const paintFlats = (ctx: Ctx, { x, w, h, wall }: Extract<Landmark, { kind: 'flats' }>): void => {
  const top = GROUND - h
  rect(ctx, PALETTE.ink, x - 1, top - 1, w + 2, h + 1)
  rect(ctx, wall, x, top, w, h)
  for (let y = top + 4; y < GROUND - 6; y += 7) {
    rect(ctx, PALETTE.ink, x, y + 5, w, 1)
    for (let wx = 4; wx + 5 < w; wx += 8) {
      rect(ctx, noise(x + y * 3 + wx) > 0.55 ? PALETTE.yellow : '#1f2430', x + wx, y, 5, 4)
    }
  }
  rect(ctx, PALETTE.gunmetal, x + 4, top - 4, 8, 4)
}

const paintRoadSign = (ctx: Ctx, { x, text: label }: Extract<Landmark, { kind: 'roadSign' }>): void => {
  rect(ctx, PALETTE.gunmetal, x + 6, 30, 3, 50)
  rect(ctx, PALETTE.gunmetal, x + 62, 30, 3, 50)
  rect(ctx, PALETTE.gunmetal, x, 28, 72, 3)
  rect(ctx, PALETTE.ink, x + 2, 8, 68, 22)
  rect(ctx, '#2f7a4a', x + 3, 9, 66, 20)
  rect(ctx, PALETTE.chrome, x + 5, 11, 62, 1)
  rect(ctx, PALETTE.chrome, x + 5, 26, 62, 1)
  text(ctx, PALETTE.chrome, label, x + 36 - (label.length * GLYPH_ADVANCE * 2) / 2, 14, 2)
}

const LANDMARK_PAINTERS: { [K in Landmark['kind']]: (ctx: Ctx, landmark: Extract<Landmark, { kind: K }>) => void } = {
  warehouse: paintWarehouse,
  billboard: paintBillboard,
  crane: paintCrane,
  containers: paintContainers,
  chimney: paintChimney,
  hangar: paintHangar,
  controlTower: paintControlTower,
  wagons: paintWagons,
  waterTower: paintWaterTower,
  flats: paintFlats,
  roadSign: paintRoadSign,
}

const paintLandmark = <K extends Landmark['kind']>(ctx: Ctx, landmark: Extract<Landmark, { kind: K }>): void =>
  (LANDMARK_PAINTERS[landmark.kind] as (ctx: Ctx, value: typeof landmark) => void)(ctx, landmark)

export const paintMidground = ({ landmarks }: TrackArt): HTMLCanvasElement =>
  makeLayer(MIDGROUND_WIDTH, MIDGROUND_HEIGHT, (ctx) => landmarks.forEach((landmark) => paintLandmark(ctx, landmark)))

/* Lights, barrier, track and verge. */

export const paintLights = ({ lights }: TrackArt): HTMLCanvasElement | null => {
  if (lights === null) return null
  return makeLayer(190, POLE_HEIGHT, (ctx) => {
    const isLamp = lights.kind === 'streetlamp'
    // The pool of light falls under the lamp head, measured from the left of the glow.
    const centre = isLamp ? 66 : 50
    dither(ctx, lights.glow, 44, 10, 100, POLE_HEIGHT - 10, (x, y) => {
      const spread = 10 + (y / (POLE_HEIGHT - 10)) * 38
      return Math.abs(x - centre) < spread ? 0.3 * (1 - y / POLE_HEIGHT) : 0
    })
    rect(ctx, PALETTE.ink, 92, 6, 5, POLE_HEIGHT)
    rect(ctx, PALETTE.steel, 93, 6, 2, POLE_HEIGHT)
    if (isLamp) {
      rect(ctx, PALETTE.ink, 100, 4, 4, 4)
      rect(ctx, PALETTE.ink, 104, 3, 14, 4)
      rect(ctx, lights.glow, 106, 6, 10, 2)
      rect(ctx, PALETTE.ink, 95, 6, 6, 3)
    } else {
      rect(ctx, PALETTE.ink, 78, 1, 33, 9)
      for (let i = 0; i < 4; i += 1) rect(ctx, PALETTE.cream, 80 + i * 8, 3, 6, 5)
    }
  })
}

export const paintBarrier = ({ boards }: TrackArt): HTMLCanvasElement =>
  makeLayer(336, BARRIER_HEIGHT, (ctx) => {
    rect(ctx, PALETTE.ink, 0, 0, 336, BARRIER_HEIGHT)
    rect(ctx, PALETTE.silver, 0, 1, 336, 2)
    rect(ctx, PALETTE.steel, 0, 3, 336, 10)
    rect(ctx, PALETTE.steelDark, 0, 11, 336, 3)
    for (let i = 0; i < 336; i += 28) rect(ctx, PALETTE.gunmetalDark, i, 1, 2, 14)
    boards.forEach(([label, color], index) => {
      const x = 10 + index * 112
      rect(ctx, PALETTE.ink, x, 3, 64, 10)
      rect(ctx, color, x + 1, 4, 62, 8)
      text(ctx, PALETTE.ink, label, x + 33 - (label.length * GLYPH_ADVANCE) / 2, 6)
    })
  })

export const paintTrack = ({ surface }: TrackArt): HTMLCanvasElement =>
  makeLayer(280, TRACK_HEIGHT, (ctx) => {
    rect(ctx, surface.base, 0, 0, 280, TRACK_HEIGHT)
    for (let i = 0; i < 330; i += 1) {
      const color = noise(i) > 0.5 ? surface.dark : surface.light
      rect(ctx, color, noise(i + 1) * 278, noise(i + 900) * TRACK_HEIGHT, 1 + noise(i + 4) * 4, 1)
    }
    for (const y of [12, 18, 44, 52]) dither(ctx, surface.dark, 0, y, 280, 4, 0.6)
    const [kerb, kerbAlt] = surface.kerb
    for (let i = 0; i < 280; i += 14) {
      rect(ctx, i % 28 === 0 ? kerb : kerbAlt, i, 0, 14, 3)
      rect(ctx, PALETTE.ink, i, 3, 14, 1)
    }
    for (let i = 0; i < 280; i += 40) rect(ctx, surface.lane, i, 30, 24, 2)
    rect(ctx, PALETTE.chrome, 0, TRACK_HEIGHT - 4, 280, 2)
  })

const paintCones = (ctx: Ctx, xs: readonly number[]): void => {
  for (const x of xs) {
    rect(ctx, PALETTE.ink, x - 1, 17, 12, 3)
    rect(ctx, PALETTE.orange, x + 1, 13, 8, 4)
    rect(ctx, PALETTE.chrome, x + 2, 10, 6, 3)
    rect(ctx, PALETTE.orange, x + 3, 6, 4, 4)
  }
}

const paintTyreStacks = (ctx: Ctx, xs: readonly number[]): void => {
  for (const x of xs) {
    for (let n = 0; n < 3; n += 1) {
      rect(ctx, PALETTE.ink, x, 15 - n * 6, 15, 6)
      rect(ctx, '#34373b', x + 1, 16 - n * 6, 13, 2)
    }
    rect(ctx, x % 4 === 2 ? PALETTE.chrome : PALETTE.red, x + 1, 9, 13, 2)
  }
}

const paintGround = (ctx: Ctx, base: string, edge: string, speck: string): void => {
  rect(ctx, base, 0, 6, FOREGROUND_WIDTH, FOREGROUND_HEIGHT)
  rect(ctx, edge, 0, 6, FOREGROUND_WIDTH, 1)
  for (let i = 0; i < 90; i += 1) rect(ctx, speck, noise(i + 2) * (FOREGROUND_WIDTH - 2), 8 + noise(i + 60) * 13, 3, 1)
}

const FOREGROUND_PAINTERS: Record<ForegroundKind, (ctx: Ctx) => void> = {
  yard: (ctx) => {
    paintGround(ctx, '#2a2622', '#4a4037', '#3a332c')
    paintTyreStacks(ctx, [18, 34, 50, 224, 240])
    paintCones(ctx, [118, 142, 166, 320, 352])
  },
  quay: (ctx) => {
    rect(ctx, '#3e4448', 0, 6, FOREGROUND_WIDTH, 6)
    rect(ctx, PALETTE.silver, 0, 6, FOREGROUND_WIDTH, 1)
    for (let i = 0; i < FOREGROUND_WIDTH; i += 2) rect(ctx, i % 16 < 8 ? PALETTE.yellow : PALETTE.ink, i, 11, 2, 1)
    rect(ctx, '#0d1a2a', 0, 12, FOREGROUND_WIDTH, FOREGROUND_HEIGHT - 12)
    dither(ctx, '#23405c', 0, 12, FOREGROUND_WIDTH, FOREGROUND_HEIGHT - 12, (x, y) => (Math.sin(x / 5 + y * 2) > 0.6 ? 0.7 : 0.1))
    for (const x of [30, 130, 230, 330]) {
      rect(ctx, PALETTE.ink, x - 1, 0, 10, 8)
      rect(ctx, PALETTE.gunmetal, x, 1, 8, 6)
      rect(ctx, PALETTE.silver, x, 1, 8, 1)
      line(ctx, '#c9b06a', [x + 8, 4], [x + 40, 9])
    }
  },
  slag: (ctx) => {
    paintGround(ctx, '#211814', '#4a2a1c', '#2e211a')
    for (let i = 0; i < 18; i += 1) rect(ctx, noise(i + 9) > 0.5 ? PALETTE.orange : PALETTE.red, noise(i + 31) * FOREGROUND_WIDTH, 10 + noise(i + 77) * 10, 2, 1)
    for (const x of [40, 60, 260]) {
      rect(ctx, PALETTE.ink, x, 3, 13, 15)
      rect(ctx, '#7c1f24', x + 1, 4, 11, 13)
      rect(ctx, PALETTE.yellow, x + 1, 8, 11, 2)
    }
    paintCones(ctx, [150, 176, 340])
  },
  snow: (ctx) => {
    paintGround(ctx, '#d8e0ea', '#ffffff', '#b8c6dc')
    dither(ctx, '#9aa8c4', 0, 12, FOREGROUND_WIDTH, 10, (_, y) => y / 12)
    rect(ctx, PALETTE.gunmetal, 0, 17, FOREGROUND_WIDTH, 1)
    for (let i = 0; i < FOREGROUND_WIDTH; i += 7) rect(ctx, '#6b4628', i, 16, 3, 3)
    for (const x of [70, 250]) {
      rect(ctx, PALETTE.ink, x, 0, 3, 14)
      rect(ctx, PALETTE.ink, x - 3, 0, 9, 6)
      rect(ctx, PALETTE.red, x - 2, 1, 7, 2)
      rect(ctx, PALETTE.green, x - 2, 3, 7, 2)
    }
    paintCones(ctx, [150, 330])
  },
  sand: (ctx) => {
    paintGround(ctx, '#c8a070', '#e0c090', '#b08458')
    for (const x of [26, 150, 290]) {
      rect(ctx, '#6a6a3a', x, 10, 9, 4)
      rect(ctx, '#8a8a4a', x + 2, 8, 5, 3)
    }
    for (let x = 10; x < FOREGROUND_WIDTH; x += 70) {
      rect(ctx, PALETTE.ink, x, 7, 5, 4)
      rect(ctx, PALETTE.yellow, x + 1, 7, 3, 2)
    }
  },
  verge: (ctx) => {
    paintGround(ctx, '#1e2a1e', '#2e3e2a', '#28361f')
    rect(ctx, PALETTE.ink, 0, 2, FOREGROUND_WIDTH, 7)
    rect(ctx, PALETTE.silver, 0, 3, FOREGROUND_WIDTH, 2)
    rect(ctx, PALETTE.gunmetal, 0, 5, FOREGROUND_WIDTH, 2)
    for (let x = 0; x < FOREGROUND_WIDTH; x += 30) {
      rect(ctx, PALETTE.ink, x, 2, 3, 16)
      rect(ctx, x % 60 === 0 ? PALETTE.red : PALETTE.chrome, x, 9, 3, 2)
    }
  },
}

export const paintForeground = ({ foreground }: TrackArt): HTMLCanvasElement =>
  makeLayer(FOREGROUND_WIDTH, FOREGROUND_HEIGHT, (ctx) => FOREGROUND_PAINTERS[foreground](ctx))

/* Weather: drawn fresh each frame over the scene, from fixed seeds so it needs no state. */

const WEATHER: Record<Exclude<Weather, 'none'>, { count: number; color: string; vx: number; vy: number; w: number; h: number }> = {
  rain: { count: 46, color: '#8fb0d0', vx: -40, vy: 260, w: 1, h: 5 },
  snow: { count: 60, color: '#ffffff', vx: -18, vy: 26, w: 1, h: 1 },
  embers: { count: 26, color: PALETTE.orange, vx: 8, vy: -22, w: 1, h: 1 },
  dust: { count: 22, color: '#e8d0a0', vx: -70, vy: 4, w: 2, h: 1 },
}

export const drawWeather = (ctx: Ctx, weather: Weather, width: number, height: number, time: number, scroll: number): void => {
  if (weather === 'none') return
  const { count, color, vx, vy, w, h } = WEATHER[weather]
  const wrap = (value: number, size: number): number => ((value % size) + size) % size
  for (let i = 0; i < count; i += 1) {
    const speed = 0.6 + noise(i + 400) * 0.8
    const x = wrap(noise(i + 100) * width + (vx * time - scroll * 0.9) * speed, width + 10) - 5
    const y = wrap(noise(i + 200) * height + vy * time * speed, height)
    rect(ctx, weather === 'embers' && i % 3 === 0 ? PALETTE.yellow : color, x, y, w, h)
    if (weather === 'snow' && i % 4 === 0) rect(ctx, color, x + 1, y, 1, 1)
  }
}
