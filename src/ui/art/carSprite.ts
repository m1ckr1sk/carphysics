import { carArtById, type CarArt, type WheelArt } from '../../data/cars/carArt'
import type { CarId } from '../../data/cars/cars'
import type { Livery } from '../../data/opponents/opponents'
import type { UpgradeLevels } from '../../game/upgrades/tuning'

import { PALETTE } from './palette'
import { disc, isInside, line, makeLayer, rect, type Ctx } from './pixel'

export const CAR_WIDTH = 112
export const CAR_HEIGHT = 44
export const CAR_GROUND_Y = 42

const SILHOUETTE_FILL = '#14161a'
const SILHOUETTE_EDGE = PALETTE.steel
const TWO_PI = Math.PI * 2
/** Sidewall lettering for each stage of tyre. */
const TYRE_MARKINGS = [null, PALETTE.chrome, PALETTE.yellow, PALETTE.red] as const
const SPOKE_COUNT = { steel: 4, spoke: 5, drag: 3 } as const

const paintedPixel = (art: CarArt, x: number, y: number, depth: number): string => {
  const [highlight, light, base, shade, deep] = art.paint
  if (depth === 0) return highlight
  if (depth <= 2) return light
  if (y === art.beltline) return highlight
  if (y === art.beltline + 1) return shade
  if (art.stripe && y >= art.stripe.y && y < art.stripe.y + art.stripe.height) return art.stripe.color
  if (y >= 34) return deep
  if (y >= 31) return (x + y) % 2 === 0 ? deep : shade
  if (y >= 29) return shade
  if (y === 28) return (x + y) % 2 === 0 ? shade : base
  return base
}

const paintWindows = (ctx: Ctx, art: CarArt): void => {
  art.windows.forEach((shape) => {
    for (let y = 0; y < CAR_HEIGHT; y += 1) {
      for (let x = 0; x < CAR_WIDTH; x += 1) {
        if (!isInside(shape, x + 0.5, y + 0.5)) continue
        const glint = (x + y) % 17
        const color = glint < 3 ? '#b9d8ea' : glint === 4 ? '#7f99b1' : y < 14 ? '#3a4d60' : '#1f2b38'
        rect(ctx, color, x, y, 1, 1)
      }
    }
  })
}

const paintDetails = (ctx: Ctx, art: CarArt): void => {
  const deep = art.paint[4]
  art.panelLines.forEach((x) => {
    rect(ctx, deep, x, art.beltline + 2, 1, 33 - art.beltline)
    rect(ctx, PALETTE.ink, x - 6, art.beltline + 3, 4, 1)
  })
  art.parts.forEach(([color, x, y, w, h]) => rect(ctx, color, x, y, w, h))
  rect(ctx, PALETTE.cream, art.headlight[0], art.headlight[1], 4, 3)
  rect(ctx, PALETTE.chrome, art.headlight[0] + 2, art.headlight[1], 2, 1)
  rect(ctx, PALETTE.red, art.tailLight[0], art.tailLight[1], 2, 4)
  rect(ctx, '#ff8a6a', art.tailLight[0], art.tailLight[1], 1, 2)
}

/** Bolts on the parts you can see from trackside. Each stage adds to the last. */
const paintUpgrades = (ctx: Ctx, art: CarArt, { engine = 0, aerodynamics = 0 }: UpgradeLevels): void => {
  const { bonnet, wing, nose } = art.mounts
  const [, light, base] = art.paint
  if (engine >= 1) {
    const x = Math.max(1, art.exhaust[0] - 2)
    rect(ctx, PALETTE.silver, x, art.exhaust[1] - 2, 8, 3)
    rect(ctx, PALETTE.chrome, x, art.exhaust[1] - 2, 8, 1)
  }
  if (engine >= 2) {
    rect(ctx, base, bonnet[0], bonnet[1] - 2, 11, 4)
    rect(ctx, light, bonnet[0], bonnet[1] - 2, 11, 1)
    rect(ctx, PALETTE.ink, bonnet[0] + 9, bonnet[1] - 1, 2, 2)
  }
  if (engine >= 3) {
    rect(ctx, PALETTE.silver, bonnet[0] + 1, bonnet[1] - 6, 7, 4)
    rect(ctx, PALETTE.chrome, bonnet[0] + 1, bonnet[1] - 6, 7, 1)
    rect(ctx, PALETTE.orange, bonnet[0] + 8, bonnet[1] - 7, 2, 5)
  }
  if (aerodynamics >= 1) {
    rect(ctx, PALETTE.yellow, nose[0], nose[1], 13, 1)
    rect(ctx, PALETTE.gunmetal, nose[0], nose[1] + 1, 11, 1)
  }
  if (aerodynamics >= 2) {
    const [rear, front] = art.wheels
    const x = rear.x + rear.radius + 3
    rect(ctx, PALETTE.yellow, x, 36, front.x - front.radius - 3 - x, 1)
  }
  if (aerodynamics >= 3) {
    rect(ctx, PALETTE.steelLight, wing[0] + 5, wing[1] - 5, 2, 5)
    rect(ctx, PALETTE.steelLight, wing[0] + 12, wing[1] - 5, 2, 5)
    rect(ctx, PALETTE.yellow, wing[0] - 1, wing[1] - 7, 20, 2)
    rect(ctx, PALETTE.ink, wing[0] - 1, wing[1] - 5, 20, 1)
    rect(ctx, PALETTE.red, wing[0] - 1, wing[1] - 8, 3, 6)
  }
}

/** Adds the heavy one-pixel outline around everything painted so far. */
const outline = (ctx: Ctx, color: string): void => {
  const { data } = ctx.getImageData(0, 0, CAR_WIDTH, CAR_HEIGHT)
  const solid = (x: number, y: number): boolean =>
    x >= 0 && y >= 0 && x < CAR_WIDTH && y < CAR_HEIGHT && data[(y * CAR_WIDTH + x) * 4 + 3] > 0
  for (let y = 0; y < CAR_HEIGHT; y += 1) {
    for (let x = 0; x < CAR_WIDTH; x += 1) {
      if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) {
        rect(ctx, color, x, y, 1, 1)
      }
    }
  }
}

const paintBody = (ctx: Ctx, art: CarArt, silhouette: boolean, upgrades: UpgradeLevels): void => {
  for (let x = 0; x < CAR_WIDTH; x += 1) {
    let top = -1
    for (let y = 0; y < CAR_HEIGHT; y += 1) {
      if (!isInside(art.body, x + 0.5, y + 0.5)) continue
      if (top < 0) top = y
      rect(ctx, paintedPixel(art, x, y, y - top), x, y, 1, 1)
    }
  }
  paintWindows(ctx, art)
  paintDetails(ctx, art)
  paintUpgrades(ctx, art, upgrades)
  art.wheels.forEach((wheel) => disc(ctx, PALETTE.ink, wheel.x, CAR_GROUND_Y - wheel.radius, wheel.radius + 1))

  if (silhouette) {
    ctx.globalCompositeOperation = 'source-in'
    rect(ctx, SILHOUETTE_FILL, 0, 0, CAR_WIDTH, CAR_HEIGHT)
    ctx.globalCompositeOperation = 'source-over'
  }
  outline(ctx, silhouette ? SILHOUETTE_EDGE : PALETTE.ink)
}

const bodyCache = new Map<string, HTMLCanvasElement>()

const applyLivery = (art: CarArt, { paint, stripe }: Livery): CarArt => ({
  ...art,
  paint,
  stripe: art.stripe && { ...art.stripe, color: stripe },
})

const getBody = (carId: CarId, silhouette: boolean, upgrades: UpgradeLevels, livery?: Livery): HTMLCanvasElement => {
  const key = `${carId}:${String(silhouette)}:${livery?.id ?? 'factory'}:${upgrades.engine ?? 0}:${upgrades.aerodynamics ?? 0}`
  const cached = bodyCache.get(key)
  if (cached) return cached
  const art = livery ? applyLivery(carArtById[carId], livery) : carArtById[carId]
  const layer = makeLayer(CAR_WIDTH, CAR_HEIGHT, (ctx) => paintBody(ctx, art, silhouette, upgrades))
  bodyCache.set(key, layer)
  return layer
}

const drawWheel = (
  ctx: Ctx, wheel: WheelArt, x: number, y: number, angle: number, marking: string | null,
): void => {
  const { radius, rim } = wheel
  const rimRadius = radius - (rim === 'drag' ? 4 : 2)
  disc(ctx, PALETTE.ink, x, y, radius)
  disc(ctx, '#26282c', x, y, radius - 1)
  disc(ctx, rim === 'steel' ? PALETTE.gunmetal : PALETTE.coal, x, y, rimRadius)
  const spokes = SPOKE_COUNT[rim]
  for (let i = 0; i < spokes; i += 1) {
    const a = angle + (i / spokes) * TWO_PI
    const tip = [x + Math.cos(a) * rimRadius, y + Math.sin(a) * rimRadius] as const
    line(ctx, rim === 'steel' ? PALETTE.silver : PALETTE.chrome, [x, y], tip)
  }
  for (let a = 0; a < TWO_PI; a += 0.2) {
    const lit = Math.sin(a) < -0.2
    const color = rim === 'drag' ? (lit ? PALETTE.chrome : PALETTE.silver) : lit ? PALETTE.silver : PALETTE.gunmetal
    rect(ctx, color, x + Math.cos(a) * rimRadius, y + Math.sin(a) * rimRadius, 1, 1)
  }
  rect(ctx, rim === 'drag' ? PALETTE.orange : PALETTE.chrome, x - 1, y - 1, 2, 2)
  if (marking === null) return
  // Two arcs of lettering that turn with the wheel.
  for (const side of [0, Math.PI]) {
    for (let a = -0.7; a <= 0.7; a += 0.14) {
      const at = angle + side + a
      rect(ctx, marking, x + Math.cos(at) * (radius - 1), y + Math.sin(at) * (radius - 1), 1, 1)
    }
  }
}

interface DrawCarOptions {
  wheelAngle?: number
  /** Extra turn for the driven wheel, for wheelspin. */
  spinAngle?: number
  silhouette?: boolean
  bodyLift?: number
  livery?: Livery
  upgrades?: UpgradeLevels
}

/** Draws a car with its tyres resting on groundY. */
export const drawCar = (
  ctx: Ctx, carId: CarId, x: number, groundY: number,
  { wheelAngle = 0.4, spinAngle = 0, silhouette = false, bodyLift = 0, livery, upgrades = {} }: DrawCarOptions = {},
): void => {
  const left = Math.round(x)
  const top = Math.round(groundY) - CAR_GROUND_Y
  ctx.drawImage(getBody(carId, silhouette, upgrades, livery), left, top - bodyLift)
  if (silhouette) return
  const { wheels, drivenWheel } = carArtById[carId]
  const marking = TYRE_MARKINGS[upgrades.traction ?? 0] ?? null
  wheels.forEach((wheel, index) => {
    const isDriven = index === (drivenWheel === 'rear' ? 0 : 1)
    const angle = isDriven ? wheelAngle + spinAngle : wheelAngle
    drawWheel(ctx, wheel, left + wheel.x, top + CAR_GROUND_Y - wheel.radius, angle, marking)
  })
}
