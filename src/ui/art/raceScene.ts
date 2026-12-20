import { carArtById } from '../../data/cars/carArt'
import { trackArtById } from '../../data/tracks/trackArt'
import type { TrackId } from '../../data/tracks/tracks'
import type { CarId } from '../../data/cars/cars'
import type { Livery } from '../../data/opponents/opponents'
import { sampleRun, type SimulatedRun } from '../../game/race/simulateRun'
import { START_LIGHTS, type StartLight } from '../../game/race/startSequence'
import type { RaceStatus, RaceTelemetry } from '../../game/race/types'
import type { UpgradeLevels } from '../../game/upgrades/tuning'

import { CAR_GROUND_Y, CAR_WIDTH, drawCar } from './carSprite'
import { PALETTE } from './palette'
import { disc, dither, GLYPH_ADVANCE, noise, rect, text, tileLayer, type Ctx } from './pixel'
import {
  BARRIER_HEIGHT, drawWeather, FOREGROUND_HEIGHT, MIDGROUND_HEIGHT, paintBarrier, paintClouds, paintForeground,
  paintLights, paintMidground, paintSky, paintSkyline, paintTrack, POLE_HEIGHT, SKYLINE_HEIGHT, TRACK_HEIGHT,
} from './trackScenery'

const PIXELS_PER_METER = 14
const WHEEL_RADIUS_M = 0.33
const LANE_OFFSET_FROM_BOTTOM = 32
const RIVAL_LANE_OFFSET_FROM_BOTTOM = 59
const PARALLAX = { cloud: 0.02, skyline: 0.06, warehouse: 0.3, pole: 0.6, foreground: 1.3 } as const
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

const SMOKE = ['#e3e8ec', '#c3cad0', '#a8b1b9', '#8a939b']

interface Particle { x: number; y: number; vx: number; vy: number; age: number; life: number }

export interface RivalEntry {
  carId: CarId
  upgrades: UpgradeLevels
  livery: Livery
  /** Null while the cars wait in race prep. */
  run: SimulatedRun | null
}

export interface RaceFrame {
  carId: CarId
  upgrades: UpgradeLevels
  telemetry: RaceTelemetry
  status: RaceStatus
  throttlePressed: boolean
  trackId: TrackId
  trackLengthMeters: number
  rival: RivalEntry
  reducedMotion: boolean
}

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

const paintScenery = (trackId: TrackId) => {
  const art = trackArtById[trackId]
  return {
    clouds: art.clouds && paintClouds(art.clouds),
    skyline: paintSkyline(art),
    midground: paintMidground(art),
    lights: paintLights(art),
    barrier: paintBarrier(art),
    track: paintTrack(art),
    foreground: paintForeground(art),
  }
}

export const createRaceScene = () => {
  // Each track's scenery is painted once, the first time it is shown.
  const scenery = new Map<TrackId, ReturnType<typeof paintScenery>>()
  const getScenery = (trackId: TrackId) => {
    const cached = scenery.get(trackId)
    if (cached) return cached
    const painted = paintScenery(trackId)
    scenery.set(trackId, painted)
    return painted
  }
  let sky: HTMLCanvasElement | null = null
  let skyTrackId: TrackId | null = null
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
    const { rival, telemetry } = frame
    const art = carArtById[rival.carId]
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
    drawCar(ctx, rival.carId, x, groundY, {
      wheelAngle: sample.distanceMeters / WHEEL_RADIUS_M, livery: rival.livery, upgrades: rival.upgrades,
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

    const art = trackArtById[frame.trackId]
    const { clouds, skyline, midground, lights, barrier, track, foreground } = getScenery(frame.trackId)
    if (sky === null || skyTrackId !== frame.trackId || sky.width !== width || sky.height !== barrierTop) {
      sky = paintSky(width, barrierTop, art)
      skyTrackId = frame.trackId
    }

    ctx.save()
    if (shake > 0) ctx.translate(0, Math.floor(time * 40) % 2 === 0 ? SHAKE_PIXELS : -SHAKE_PIXELS)
    ctx.drawImage(sky, 0, 0)
    if (clouds) tileLayer(ctx, clouds, scroll * PARALLAX.cloud + time * 1.5, barrierTop * 0.18, width)
    tileLayer(ctx, skyline, scroll * PARALLAX.skyline + 40, barrierTop - SKYLINE_HEIGHT - 6, width)
    tileLayer(ctx, midground, scroll * PARALLAX.warehouse, barrierTop - MIDGROUND_HEIGHT + 1, width)
    if (lights) tileLayer(ctx, lights, scroll * PARALLAX.pole, barrierTop - POLE_HEIGHT + 1, width)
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

    const carArt = carArtById[frame.carId]
    dither(ctx, PALETTE.ink, carX + 6, laneY - 2, CAR_WIDTH - 16, 5, 0.75)
    const { wheelspin, speedKph } = telemetry
    const isLaunching = frame.status === 'running' && frame.throttlePressed && speedKph < BURNOUT_SPEED_KPH
    if (wheelspin || isLaunching) {
      const wheelX = carX + carArt.wheels[carArt.drivenWheel === 'rear' ? 0 : 1].x - 6
      emitSmoke(wheelspin ? WHEELSPIN_SMOKE_PER_SECOND : SMOKE_PER_SECOND, delta, wheelX, laneY)
    }
    drawSmoke(ctx, delta, speedKph)
    const engineOn = frame.status === 'running' || frame.status === 'countdown'
    const rumble = engineOn && !frame.reducedMotion && Math.floor(time * 18) % 2 === 0 ? 1 : 0
    drawCar(ctx, frame.carId, carX, laneY, {
      wheelAngle: meters / WHEEL_RADIUS_M, spinAngle, bodyLift: rumble, upgrades: frame.upgrades,
    })
    const exhaustX = carX + carArt.exhaust[0]
    const exhaustY = laneY - CAR_GROUND_Y + carArt.exhaust[1]
    if (boost > 0) drawFlame(ctx, exhaustX, exhaustY, 13 + (Math.floor(time * 24) % 3) * 3, true)
    else if (burst > 0) drawFlame(ctx, exhaustX, exhaustY, 8 + Math.ceil(burst * 22), false)

    drawWeather(ctx, art.weather, width, height, frame.reducedMotion ? 0 : time, scroll)
    tileLayer(ctx, foreground, scroll * PARALLAX.foreground, height - FOREGROUND_HEIGHT, width)
    ctx.restore()
  }
}
