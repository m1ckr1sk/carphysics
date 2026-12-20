import { carArtById } from '../../data/cars/carArt'
import type { CarId } from '../../data/cars/cars'
import type { Livery } from '../../data/opponents/opponents'
import { sampleRun, type SimulatedRun } from '../../game/race/simulateRun'
import { START_LIGHTS, type StartLight } from '../../game/race/startSequence'
import type { RaceStatus, RaceTelemetry } from '../../game/race/types'
import type { UpgradeLevels } from '../../game/upgrades/tuning'

import { CAR_GROUND_Y, CAR_WIDTH, drawCar } from './carSprite'
import { PALETTE } from './palette'
import { disc, dither, GLYPH_ADVANCE, line, makeLayer, noise, rect, text, tileLayer, type Ctx } from './pixel'

const PIXELS_PER_METER = 14
const WHEEL_RADIUS_M = 0.33
const FOREGROUND_HEIGHT = 22
const TRACK_HEIGHT = 64
const BARRIER_HEIGHT = 16
const LANE_OFFSET_FROM_BOTTOM = 32
const RIVAL_LANE_OFFSET_FROM_BOTTOM = 59
const PARALLAX = { cloud: 0.02, skyline: 0.06, warehouse: 0.3, pole: 0.6, foreground: 1.3 } as const
const SKYLINE_HEIGHT = 84
const WAREHOUSE_HEIGHT = 80
const POLE_HEIGHT = 100
const MARKER_SPACING_M = 100
const MAX_PARTICLES = 36
const BURNOUT_SPEED_KPH = 45
const SMOKE_PER_SECOND = 45
const WHEELSPIN_SMOKE_PER_SECOND = 110
const WHEELSPIN_RADIANS_PER_SECOND = 34
const SHIFT_BURST_SECONDS = 0.28
const NITROUS_FLAME_SECONDS = 0.95
const NITROUS_DROP = 0.1
const SHAKE_PIXELS = 2
const SPEED_LINE_KPH = 110
const COAST_DECAY = 1.2
const MAX_FRAME_SECONDS = 0.05

const SKY_BANDS = ['#1c2136', '#2d2c4b', '#4b3559', '#7c4257', '#b55a40', '#e58828', '#f3bd5c']
const SMOKE = ['#e3e8ec', '#c3cad0', '#a8b1b9', '#8a939b']

interface Particle { x: number; y: number; vx: number; vy: number; age: number; life: number }

export interface RivalEntry {
  livery: Livery
  /** Null while the cars wait in race prep. */
  run: SimulatedRun | null
}

export interface RaceFrame {
  carId: CarId
  /** The player's fitted parts. The rival uses the same model without them. */
  upgrades: UpgradeLevels
  telemetry: RaceTelemetry
  status: RaceStatus
  throttlePressed: boolean
  trackLengthMeters: number
  rival: RivalEntry
  reducedMotion: boolean
}

const paintSky = (width: number, horizon: number): HTMLCanvasElement =>
  makeLayer(width, horizon, (ctx) => {
    const band = horizon / SKY_BANDS.length
    SKY_BANDS.forEach((color, index) => {
      rect(ctx, color, 0, Math.floor(index * band), width, Math.ceil(band) + 1)
      const next = SKY_BANDS[index + 1]
      if (next) dither(ctx, next, 0, Math.floor(index * band), width, Math.ceil(band), (_, y) => y / band)
    })
    for (let i = 0; i < 24; i += 1) {
      rect(ctx, '#8f94b8', noise(i + 3) * width, noise(i + 40) * horizon * 0.25, 1, 1)
    }
  })

const paintClouds = (): HTMLCanvasElement =>
  makeLayer(520, 60, (ctx) => {
    for (let i = 0; i < 5; i += 1) {
      const x = 14 + i * 102
      const y = 14 + noise(i + 5) * 30
      const w = 46 + noise(i + 12) * 34
      rect(ctx, '#5d4361', x, y, w, 4)
      rect(ctx, '#5d4361', x + 9, y - 3, w * 0.5, 3)
      rect(ctx, '#c46a52', x + 5, y + 4, w - 14, 2)
      rect(ctx, '#f0a060', x + 12, y + 6, w - 34, 1)
    }
  })

const paintSkyline = (): HTMLCanvasElement =>
  makeLayer(480, SKYLINE_HEIGHT, (ctx) => {
    const color = '#3b2f4a'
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
        rect(ctx, '#d08a4a', i * 30 + noise(i * 9 + n) * 28, SKYLINE_HEIGHT - noise(i + n * 5) * h, 1, 2)
      }
    }
    rect(ctx, color, 330, 12, 3, 72)
    rect(ctx, color, 300, 14, 66, 2)
    line(ctx, color, [331, 6], [300, 14])
    line(ctx, color, [331, 6], [365, 14])
    rect(ctx, color, 308, 16, 1, 22)
  })

const paintWarehouse = (ctx: Ctx, x: number, w: number, h: number, name: string, wall: string, lit: string): void => {
  const top = WAREHOUSE_HEIGHT - h
  rect(ctx, PALETTE.ink, x - 1, top - 1, w + 2, h + 1)
  rect(ctx, wall, x, top, w, h)
  for (let i = 0; i < w; i += 4) rect(ctx, PALETTE.ink, x + i, top + 2, 1, h - 2)
  dither(ctx, '#1f2730', x, top, w, h, (px, py) => (px / w) * 0.3 + (py / h) * 0.35)
  for (let i = 0; i + 18 <= w; i += 18) {
    for (let n = 0; n < 8; n += 1) rect(ctx, PALETTE.steelDark, x + i + n * 2, top - n, 18 - n * 2, 1)
    rect(ctx, lit, x + i + 15, top - 4, 2, 4)
  }
  rect(ctx, PALETTE.silver, x, top, w, 1)
  const signWidth = name.length * GLYPH_ADVANCE + 5
  rect(ctx, PALETTE.ink, x + 7, top + 6, signWidth, 11)
  rect(ctx, lit, x + 8, top + 7, signWidth - 2, 9)
  text(ctx, PALETTE.ink, name, x + 10, top + 9)
  for (let i = 8; i + 10 < w; i += 16) {
    rect(ctx, PALETTE.ink, x + i - 1, top + 22, 11, 9)
    rect(ctx, noise(x + i) > 0.35 ? PALETTE.yellow : '#2b3440', x + i, top + 23, 9, 7)
    rect(ctx, PALETTE.ink, x + i + 4, top + 23, 1, 7)
  }
}

const paintWarehouses = (): HTMLCanvasElement =>
  makeLayer(620, WAREHOUSE_HEIGHT, (ctx) => {
    paintWarehouse(ctx, 6, 112, 52, 'STEEL WORKS', '#4a5f75', PALETTE.orange)
    paintWarehouse(ctx, 136, 78, 60, 'UNIT 7', '#5a4a48', PALETTE.yellow)
    // Billboard on a gantry between the sheds.
    rect(ctx, PALETTE.gunmetal, 240, 34, 3, 46)
    rect(ctx, PALETTE.gunmetal, 298, 34, 3, 46)
    rect(ctx, PALETTE.ink, 228, 10, 86, 30)
    rect(ctx, PALETTE.silver, 229, 11, 84, 28)
    rect(ctx, PALETTE.redDark, 231, 13, 80, 24)
    text(ctx, PALETTE.yellow, 'DOMINION', 239, 16, 2)
    text(ctx, PALETTE.chrome, 'RACE FUEL', 254, 29)
    paintWarehouse(ctx, 336, 130, 48, 'TURBINE HALL', '#46607a', PALETTE.nitrous)
    paintWarehouse(ctx, 490, 94, 56, 'FOUNDRY', '#5c5044', PALETTE.orange)
  })

const paintPoles = (): HTMLCanvasElement =>
  makeLayer(190, POLE_HEIGHT, (ctx) => {
    dither(ctx, '#c9b06a', 44, 10, 100, POLE_HEIGHT - 10, (x, y) => {
      const spread = 10 + (y / (POLE_HEIGHT - 10)) * 38
      return Math.abs(x - 50) < spread ? 0.3 * (1 - y / POLE_HEIGHT) : 0
    })
    rect(ctx, PALETTE.ink, 92, 6, 5, POLE_HEIGHT)
    rect(ctx, PALETTE.steel, 93, 6, 2, POLE_HEIGHT)
    rect(ctx, PALETTE.ink, 78, 1, 33, 9)
    for (let i = 0; i < 4; i += 1) rect(ctx, PALETTE.cream, 80 + i * 8, 3, 6, 5)
  })

const paintBarrier = (): HTMLCanvasElement =>
  makeLayer(336, BARRIER_HEIGHT, (ctx) => {
    rect(ctx, PALETTE.ink, 0, 0, 336, BARRIER_HEIGHT)
    rect(ctx, PALETTE.silver, 0, 1, 336, 2)
    rect(ctx, PALETTE.steel, 0, 3, 336, 10)
    rect(ctx, PALETTE.steelDark, 0, 11, 336, 3)
    for (let i = 0; i < 336; i += 28) rect(ctx, PALETTE.gunmetalDark, i, 1, 2, 14)
    const boards = [['NITROUS', PALETTE.nitrous], ['APEX OIL', PALETTE.yellow], ['IRONSIDE', PALETTE.red]] as const
    boards.forEach(([label, color], index) => {
      rect(ctx, PALETTE.ink, 10 + index * 112, 3, 64, 10)
      rect(ctx, color, 11 + index * 112, 4, 62, 8)
      text(ctx, PALETTE.ink, label, 26 + index * 112, 6)
    })
  })

const paintTrack = (): HTMLCanvasElement =>
  makeLayer(280, TRACK_HEIGHT, (ctx) => {
    rect(ctx, '#4b5056', 0, 0, 280, TRACK_HEIGHT)
    for (let i = 0; i < 330; i += 1) {
      const color = noise(i) > 0.5 ? '#42474c' : '#575d64'
      rect(ctx, color, noise(i + 1) * 278, noise(i + 900) * TRACK_HEIGHT, 1 + noise(i + 4) * 4, 1)
    }
    for (const y of [12, 18, 44, 52]) dither(ctx, '#303439', 0, y, 280, 4, 0.6)
    for (let i = 0; i < 280; i += 14) {
      rect(ctx, i % 28 === 0 ? PALETTE.red : PALETTE.chrome, i, 0, 14, 3)
      rect(ctx, i % 28 === 0 ? PALETTE.redDark : PALETTE.silver, i, 3, 14, 1)
    }
    for (let i = 0; i < 280; i += 40) rect(ctx, PALETTE.yellow, i, 30, 24, 2)
    rect(ctx, PALETTE.chrome, 0, TRACK_HEIGHT - 4, 280, 2)
  })

const paintForeground = (): HTMLCanvasElement =>
  makeLayer(420, FOREGROUND_HEIGHT, (ctx) => {
    rect(ctx, '#2a2622', 0, 6, 420, FOREGROUND_HEIGHT)
    rect(ctx, '#4a4037', 0, 6, 420, 1)
    for (let i = 0; i < 90; i += 1) rect(ctx, '#3a332c', noise(i + 2) * 418, 8 + noise(i + 60) * 13, 3, 1)
    for (const x of [18, 34, 50, 224, 240]) {
      for (let n = 0; n < 3; n += 1) {
        rect(ctx, PALETTE.ink, x, 15 - n * 6, 15, 6)
        rect(ctx, '#34373b', x + 1, 16 - n * 6, 13, 2)
      }
      rect(ctx, x % 4 === 2 ? PALETTE.chrome : PALETTE.red, x + 1, 9, 13, 2)
    }
    for (const x of [118, 142, 166, 320, 352]) {
      rect(ctx, PALETTE.ink, x - 1, 17, 12, 3)
      rect(ctx, PALETTE.orange, x + 1, 13, 8, 4)
      rect(ctx, PALETTE.chrome, x + 2, 10, 6, 3)
      rect(ctx, PALETTE.orange, x + 3, 6, 4, 4)
    }
  })

const START_LIGHT_COLORS = { red: PALETTE.red, amber: PALETTE.orange, green: PALETTE.green } as const

const drawStartTree = (ctx: Ctx, x: number, groundY: number, lit: StartLight): void => {
  rect(ctx, PALETTE.ink, x - 1, groundY - 44, 13, 34)
  rect(ctx, PALETTE.gunmetal, x, groundY - 43, 11, 32)
  rect(ctx, PALETTE.ink, x + 3, groundY - 10, 5, 10)
  START_LIGHTS.forEach((light, index) => {
    const y = groundY - 37 + index * 10
    disc(ctx, PALETTE.ink, x + 5, y, 4)
    disc(ctx, light === lit ? START_LIGHT_COLORS[light] : '#34373b', x + 5, y, 3)
    if (light === lit) rect(ctx, PALETTE.chrome, x + 4, y - 2, 2, 2)
  })
}

const drawCheckerLine = (ctx: Ctx, x: number, top: number): void => {
  for (let row = 0; row < (TRACK_HEIGHT - 8) / 4; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      rect(ctx, (row + column) % 2 === 0 ? PALETTE.chrome : PALETTE.ink, x + column * 4, top + 4 + row * 4, 4, 4)
    }
  }
}

const drawFinishGantry = (ctx: Ctx, x: number, top: number): void => {
  rect(ctx, PALETTE.ink, x - 34, top - 74, 4, 74)
  rect(ctx, PALETTE.ink, x + 42, top - 74, 4, 74)
  rect(ctx, PALETTE.silver, x - 33, top - 74, 2, 74)
  rect(ctx, PALETTE.silver, x + 43, top - 74, 2, 74)
  rect(ctx, PALETTE.ink, x - 38, top - 86, 88, 20)
  rect(ctx, PALETTE.yellow, x - 36, top - 84, 84, 16)
  text(ctx, PALETTE.ink, 'FINISH', x - 18, top - 81, 2)
}

/** Shows how far away the rival is once their car leaves the screen. */
const drawGapPlate = (ctx: Ctx, gapMeters: number, isAhead: boolean, width: number, y: number): void => {
  const label = `${gapMeters}M`
  const plateWidth = label.length * GLYPH_ADVANCE + 15
  const x = isAhead ? width - plateWidth - 3 : 3
  rect(ctx, PALETTE.ink, x, y, plateWidth, 13)
  rect(ctx, isAhead ? PALETTE.red : PALETTE.green, x + 1, y + 1, plateWidth - 2, 11)
  const tipX = isAhead ? x + plateWidth - 4 : x + 3
  for (let i = 0; i < 4; i += 1) {
    rect(ctx, PALETTE.ink, isAhead ? tipX - i : tipX + i, y + 6 - i, 1, i * 2 + 1)
  }
  text(ctx, PALETTE.ink, label, isAhead ? x + 4 : x + 10, y + 4)
}

const drawFlame = (ctx: Ctx, x: number, y: number, length: number, blue: boolean): void => {
  const [outer, inner] = blue ? [PALETTE.nitrous, PALETTE.chrome] : [PALETTE.orange, PALETTE.yellow]
  rect(ctx, outer, x - length, y - 1, length, 3)
  rect(ctx, outer, x - length * 0.6, y - 2, length * 0.6, 5)
  rect(ctx, inner, x - length * 0.5, y, length * 0.5, 1)
}

export const createRaceScene = () => {
  const clouds = paintClouds()
  const skyline = paintSkyline()
  const warehouses = paintWarehouses()
  const poles = paintPoles()
  const barrier = paintBarrier()
  const track = paintTrack()
  const foreground = paintForeground()
  let sky: HTMLCanvasElement | null = null
  let particles: Particle[] = []
  let lastTime = 0
  let lastGear = 1
  let lastCharge = 1
  let burst = 0
  let boost = 0
  let shake = 0
  let spinAngle = 0
  let coastMeters = 0
  let coastSpeed = 0
  let finishedSeconds = 0
  let rivalGear = 1
  let rivalBurst = 0

  const advance = (frame: RaceFrame, time: number): number => {
    const { telemetry, status } = frame
    const delta = Math.min(MAX_FRAME_SECONDS, Math.max(0, time - lastTime))
    lastTime = time
    burst = Math.max(0, burst - delta)
    boost = Math.max(0, boost - delta)
    shake = Math.max(0, shake - delta)
    if (telemetry.wheelspin) spinAngle += WHEELSPIN_RADIANS_PER_SECOND * delta
    if (telemetry.gear > lastGear) {
      burst = SHIFT_BURST_SECONDS
      if (telemetry.lastShiftRating === 'perfect' && !frame.reducedMotion) shake = SHIFT_BURST_SECONDS
    }
    if (telemetry.nitrousCharge < lastCharge - NITROUS_DROP) boost = NITROUS_FLAME_SECONDS
    lastGear = telemetry.gear
    lastCharge = telemetry.nitrousCharge
    // The engine stops at the line, so let the car roll out instead of freezing.
    if (status === 'finished') {
      coastSpeed *= Math.exp(-COAST_DECAY * delta)
      coastMeters += coastSpeed * delta
      finishedSeconds += delta
    } else {
      coastSpeed = telemetry.speedKph / 3.6
      coastMeters = 0
      finishedSeconds = 0
    }
    return delta
  }

  const emitSmoke = (perSecond: number, delta: number, wheelX: number, groundY: number): void => {
    if (particles.length >= MAX_PARTICLES || Math.random() >= delta * perSecond) return
    particles.push({ x: wheelX, y: groundY - 2, vx: -30 - Math.random() * 40, vy: -5 - Math.random() * 14, age: 0, life: 0.8 })
  }

  const drawSmoke = (ctx: Ctx, delta: number, speedKph: number): void => {
    particles = particles.filter((particle) => particle.age < particle.life)
    particles.forEach((particle) => {
      particle.age += delta
      particle.x += (particle.vx - speedKph) * delta
      particle.y += particle.vy * delta
      const stage = Math.min(SMOKE.length - 1, Math.floor((particle.age / particle.life) * SMOKE.length))
      disc(ctx, SMOKE[stage], particle.x, particle.y, 2 + stage)
    })
  }

  const drawRival = (
    ctx: Ctx, frame: RaceFrame, delta: number, time: number,
    { groundY, width, toScreenX, playerMeters }: {
      groundY: number; width: number; toScreenX: (meters: number) => number; playerMeters: number
    },
  ): void => {
    const { carId, rival, telemetry } = frame
    const art = carArtById[carId]
    const sample = rival.run
      ? sampleRun(rival.run, telemetry.elapsedMs + finishedSeconds * 1000)
      : { distanceMeters: 0, speedKph: 0, gear: 1, isBoosting: false }
    rivalBurst = sample.gear > rivalGear ? SHIFT_BURST_SECONDS : Math.max(0, rivalBurst - delta)
    rivalGear = sample.gear

    const x = Math.round(toScreenX(sample.distanceMeters)) - CAR_WIDTH - 4
    const gapMeters = Math.round(Math.abs(sample.distanceMeters - playerMeters))
    if (x >= width || x <= -CAR_WIDTH) {
      drawGapPlate(ctx, gapMeters, x >= width, width, groundY - 24)
      return
    }

    dither(ctx, PALETTE.ink, x + 6, groundY - 2, CAR_WIDTH - 16, 4, 0.75)
    if (sample.speedKph > 0 && sample.speedKph < BURNOUT_SPEED_KPH && frame.status === 'running') {
      emitSmoke(SMOKE_PER_SECOND / 2, delta, x + art.wheels[art.drivenWheel === 'rear' ? 0 : 1].x - 6, groundY)
    }
    drawCar(ctx, carId, x, groundY, {
      wheelAngle: sample.distanceMeters / WHEEL_RADIUS_M, livery: rival.livery,
    })
    const exhaustY = groundY - CAR_GROUND_Y + art.exhaust[1]
    if (sample.isBoosting) drawFlame(ctx, x + art.exhaust[0], exhaustY, 13 + (Math.floor(time * 24) % 3) * 3, true)
    else if (rivalBurst > 0) drawFlame(ctx, x + art.exhaust[0], exhaustY, 8 + Math.ceil(rivalBurst * 22), false)
  }

  return (ctx: Ctx, width: number, height: number, time: number, frame: RaceFrame): void => {
    const delta = advance(frame, time)
    const { telemetry } = frame
    const meters = telemetry.distanceMeters + coastMeters
    const scroll = meters * PIXELS_PER_METER
    const trackTop = height - FOREGROUND_HEIGHT - TRACK_HEIGHT + 6
    const laneY = height - LANE_OFFSET_FROM_BOTTOM
    const barrierTop = trackTop - BARRIER_HEIGHT
    const room = Math.max(6, width - CAR_WIDTH - 24)
    const carX = Math.round(Math.min(room, 8 + Math.min(1, telemetry.speedKph / 220) * width * 0.22))
    const worldX = (at: number): number => carX + CAR_WIDTH + 4 + (at - meters) * PIXELS_PER_METER

    if (sky === null || sky.width !== width || sky.height !== barrierTop) sky = paintSky(width, barrierTop)

    ctx.save()
    if (shake > 0) ctx.translate(0, Math.floor(time * 40) % 2 === 0 ? SHAKE_PIXELS : -SHAKE_PIXELS)
    ctx.drawImage(sky, 0, 0)
    tileLayer(ctx, clouds, scroll * PARALLAX.cloud + time * 1.5, barrierTop * 0.18, width)
    tileLayer(ctx, skyline, scroll * PARALLAX.skyline + 40, barrierTop - SKYLINE_HEIGHT - 6, width)
    tileLayer(ctx, warehouses, scroll * PARALLAX.warehouse, barrierTop - WAREHOUSE_HEIGHT + 1, width)
    tileLayer(ctx, poles, scroll * PARALLAX.pole, barrierTop - POLE_HEIGHT + 1, width)
    tileLayer(ctx, barrier, scroll, barrierTop, width)
    tileLayer(ctx, track, scroll, trackTop, width)

    for (let at = MARKER_SPACING_M; at < frame.trackLengthMeters; at += MARKER_SPACING_M) {
      const x = worldX(at)
      if (x > -20 && x < width + 20) {
        rect(ctx, PALETTE.ink, x, trackTop - 26, 17, 11)
        rect(ctx, PALETTE.green, x + 1, trackTop - 25, 15, 9)
        text(ctx, PALETTE.ink, String(at), x + 3, trackTop - 23)
        rect(ctx, PALETTE.ink, x + 7, trackTop - 15, 3, 15)
      }
    }

    drawCheckerLine(ctx, worldX(0), trackTop)
    drawStartTree(ctx, worldX(0) + 14, trackTop + 6, telemetry.startLight)
    drawFinishGantry(ctx, worldX(frame.trackLengthMeters), trackTop)
    drawCheckerLine(ctx, worldX(frame.trackLengthMeters), trackTop)

    if (telemetry.speedKph > SPEED_LINE_KPH && frame.status === 'running') {
      for (let i = 0; i < 7; i += 1) {
        const x = width - ((scroll * 1.6 + noise(i) * 600) % (width + 60))
        rect(ctx, PALETTE.silver, x, trackTop + 8 + noise(i + 30) * 44, 18 + noise(i + 8) * 20, 1)
      }
    }

    drawRival(ctx, frame, delta, time, {
      groundY: height - RIVAL_LANE_OFFSET_FROM_BOTTOM, width, toScreenX: worldX, playerMeters: meters,
    })

    const art = carArtById[frame.carId]
    dither(ctx, PALETTE.ink, carX + 6, laneY - 2, CAR_WIDTH - 16, 5, 0.75)
    const { wheelspin, speedKph } = telemetry
    const isLaunching = frame.status === 'running' && frame.throttlePressed && speedKph < BURNOUT_SPEED_KPH
    if (wheelspin || isLaunching) {
      const wheelX = carX + art.wheels[art.drivenWheel === 'rear' ? 0 : 1].x - 6
      emitSmoke(wheelspin ? WHEELSPIN_SMOKE_PER_SECOND : SMOKE_PER_SECOND, delta, wheelX, laneY)
    }
    drawSmoke(ctx, delta, speedKph)
    const engineOn = frame.status === 'running' || frame.status === 'countdown'
    const rumble = engineOn && !frame.reducedMotion && Math.floor(time * 18) % 2 === 0 ? 1 : 0
    drawCar(ctx, frame.carId, carX, laneY, {
      wheelAngle: meters / WHEEL_RADIUS_M, spinAngle, bodyLift: rumble, upgrades: frame.upgrades,
    })
    const exhaustX = carX + art.exhaust[0]
    const exhaustY = laneY - CAR_GROUND_Y + art.exhaust[1]
    if (boost > 0) drawFlame(ctx, exhaustX, exhaustY, 13 + (Math.floor(time * 24) % 3) * 3, true)
    else if (burst > 0) drawFlame(ctx, exhaustX, exhaustY, 8 + Math.ceil(burst * 22), false)

    tileLayer(ctx, foreground, scroll * PARALLAX.foreground, height - FOREGROUND_HEIGHT, width)
    ctx.restore()
  }
}
