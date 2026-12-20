import type { CarId } from '../../data/cars/cars'
import type { UpgradeLevels } from '../../game/upgrades/tuning'

import { CAR_WIDTH, drawCar } from './carSprite'
import { PALETTE } from './palette'
import { dither, disc, makeLayer, noise, rect, text, type Ctx } from './pixel'

const FLOOR_HEIGHT = 30
const LIFT_RAISE = 12
const MECHANIC_CYCLE_SECONDS = 24
const MECHANIC_WALK_SECONDS = 13
const BEACON_PERIOD_SECONDS = 1.6

const paintWall = (ctx: Ctx, width: number, floorY: number): void => {
  rect(ctx, '#2f3a45', 0, 0, width, floorY)
  for (let y = 0; y < floorY; y += 6) {
    rect(ctx, '#263039', 0, y, width, 1)
    const shift = (y / 6) % 2 === 0 ? 0 : 7
    for (let x = shift; x < width; x += 14) {
      rect(ctx, '#263039', x, y, 1, 6)
      if (noise(x * 3 + y) > 0.8) rect(ctx, '#394754', x + 1, y + 1, 13, 5)
    }
  }
  dither(ctx, '#1d252d', 0, 0, width, 26, (_, y) => 1 - y / 26)
  rect(ctx, '#1d252d', 0, floorY - 10, width, 10)
  rect(ctx, PALETTE.steelDark, 0, floorY - 10, width, 1)
}

const paintCabinet = (ctx: Ctx, x: number, floorY: number): void => {
  rect(ctx, PALETTE.ink, x - 1, floorY - 47, 32, 47)
  rect(ctx, PALETTE.steel, x, floorY - 46, 30, 45)
  rect(ctx, PALETTE.steelLight, x, floorY - 46, 30, 1)
  rect(ctx, PALETTE.steelDark, x + 27, floorY - 45, 3, 44)
  for (let i = 0; i < 5; i += 1) {
    rect(ctx, PALETTE.steelDark, x, floorY - 38 + i * 8, 30, 1)
    rect(ctx, PALETTE.silver, x + 9, floorY - 35 + i * 8, 11, 2)
  }
  rect(ctx, PALETTE.gunmetal, x + 3, floorY - 52, 12, 5)
  rect(ctx, PALETTE.yellow, x + 18, floorY - 51, 6, 4)
}

const paintPegboard = (ctx: Ctx, x: number, y: number): void => {
  rect(ctx, PALETTE.ink, x - 1, y - 1, 42, 24)
  rect(ctx, PALETTE.orangeDark, x, y, 40, 22)
  for (let i = 0; i < 6; i += 1) {
    const toolX = x + 4 + i * 6
    rect(ctx, PALETTE.silver, toolX, y + 3, 2, 8 + (i % 3) * 3)
    rect(ctx, PALETTE.chrome, toolX - 1, y + 3, 4, 2)
  }
}

const paintTyreRack = (ctx: Ctx, x: number, floorY: number): void => {
  rect(ctx, PALETTE.steelDark, x - 2, floorY - 46, 2, 46)
  rect(ctx, PALETTE.steelDark, x + 34, floorY - 46, 2, 46)
  for (let row = 0; row < 2; row += 1) {
    const shelfY = floorY - 8 - row * 21
    rect(ctx, PALETTE.steel, x - 2, shelfY, 38, 2)
    for (let i = 0; i < 2; i += 1) {
      disc(ctx, PALETTE.ink, x + 8 + i * 17, shelfY - 8, 7)
      disc(ctx, PALETTE.gunmetal, x + 8 + i * 17, shelfY - 8, 3)
      disc(ctx, PALETTE.ink, x + 8 + i * 17, shelfY - 8, 1)
    }
  }
}

const paintLamp = (ctx: Ctx, x: number, floorY: number): void => {
  rect(ctx, PALETTE.ink, x, 0, 1, 12)
  dither(ctx, '#8a8a5c', x - 34, 18, 70, floorY - 18, (px, py) => {
    const spread = 8 + (py / (floorY - 18)) * 26
    return Math.abs(px - 34) < spread ? 0.34 * (1 - py / (floorY + 10)) : 0
  })
  rect(ctx, PALETTE.ink, x - 8, 11, 17, 6)
  rect(ctx, PALETTE.steel, x - 5, 12, 11, 2)
  rect(ctx, PALETTE.steelLight, x - 7, 14, 15, 2)
  rect(ctx, PALETTE.cream, x - 6, 17, 13, 1)
}

const paintFloor = (ctx: Ctx, width: number, floorY: number): void => {
  rect(ctx, '#4a4f55', 0, floorY, width, FLOOR_HEIGHT)
  rect(ctx, '#6a727a', 0, floorY, width, 1)
  for (let i = 0; i < width / 5; i += 1) {
    rect(ctx, '#3d4247', noise(i) * width, floorY + 2 + noise(i + 70) * 26, 2 + noise(i + 9) * 7, 1)
  }
  dither(ctx, '#2b2e32', 0, floorY + 16, width, FLOOR_HEIGHT - 16, (_, y) => y / 16)
}

const paintLift = (ctx: Ctx, centerX: number, floorY: number): void => {
  const left = Math.round(centerX - CAR_WIDTH / 2)
  const deckY = floorY + 14 - LIFT_RAISE
  for (const postX of [left + 24, left + 82]) {
    rect(ctx, PALETTE.ink, postX - 1, deckY, 9, LIFT_RAISE + 4)
    rect(ctx, PALETTE.silver, postX, deckY, 7, LIFT_RAISE + 2)
    rect(ctx, PALETTE.chrome, postX + 1, deckY, 2, LIFT_RAISE + 2)
    rect(ctx, PALETTE.gunmetal, postX - 4, deckY + LIFT_RAISE, 15, 4)
  }
  rect(ctx, PALETTE.ink, left - 5, deckY - 1, CAR_WIDTH + 10, 7)
  for (let x = 0; x < CAR_WIDTH + 8; x += 1) {
    rect(ctx, x % 10 < 5 ? PALETTE.yellow : PALETTE.coal, left - 4 + x, deckY + 1, 1, 4)
  }
  rect(ctx, PALETTE.silver, left - 4, deckY, CAR_WIDTH + 8, 1)
}

const drawMechanic = (ctx: Ctx, x: number, groundY: number, step: number): void => {
  const stride = step % 2 === 0 ? 2 : 0
  rect(ctx, PALETTE.ink, x - 1, groundY - 27, 9, 25)
  rect(ctx, PALETTE.orange, x, groundY - 26, 7, 3)
  rect(ctx, PALETTE.orange, x + 6, groundY - 24, 3, 1)
  rect(ctx, '#d9a178', x + 1, groundY - 23, 6, 4)
  rect(ctx, PALETTE.steel, x, groundY - 19, 7, 10)
  rect(ctx, PALETTE.steelLight, x, groundY - 19, 2, 10)
  rect(ctx, PALETTE.silver, x + 3 + stride, groundY - 13, 5, 2)
  rect(ctx, PALETTE.steelDark, x - stride + 1, groundY - 9, 3, 7)
  rect(ctx, PALETTE.steelDark, x + stride + 2, groundY - 9, 3, 7)
  rect(ctx, PALETTE.ink, x - stride + 1, groundY - 2, 4, 2)
  rect(ctx, PALETTE.ink, x + stride + 2, groundY - 2, 4, 2)
}

export const createWorkshopScene = () => {
  let backdrop: HTMLCanvasElement | null = null

  return (
    ctx: Ctx, width: number, height: number, time: number, carId: CarId, upgrades: UpgradeLevels,
  ): void => {
    const floorY = height - FLOOR_HEIGHT
    const centerX = width / 2
    if (backdrop === null || backdrop.width !== width || backdrop.height !== height) {
      backdrop = makeLayer(width, height, (layer) => {
        paintWall(layer, width, floorY)
        const lamps = Math.max(2, Math.round(width / 130))
        for (let i = 0; i < lamps; i += 1) {
          paintLamp(layer, Math.round(((i + 0.5) / lamps) * width), floorY)
        }
        paintPegboard(layer, centerX - 20, floorY - 78)
        paintCabinet(layer, 6, floorY)
        paintTyreRack(layer, width - 40, floorY)
        rect(layer, PALETTE.ink, width - 42, floorY - 78, 37, 13)
        rect(layer, PALETTE.yellow, width - 41, floorY - 77, 35, 11)
        text(layer, PALETTE.ink, 'BAY 01', width - 35, floorY - 74)
        paintFloor(layer, width, floorY)
      })
    }
    ctx.drawImage(backdrop, 0, 0)

    const beaconLit = time % BEACON_PERIOD_SECONDS < BEACON_PERIOD_SECONDS / 2
    rect(ctx, PALETTE.ink, 17, floorY - 60, 8, 8)
    rect(ctx, beaconLit ? PALETTE.orange : PALETTE.orangeDark, 18, floorY - 59, 6, 6)
    if (beaconLit) rect(ctx, PALETTE.cream, 19, floorY - 58, 2, 2)

    const cycle = time % MECHANIC_CYCLE_SECONDS
    if (cycle < MECHANIC_WALK_SECONDS) {
      const walked = Math.floor((cycle / MECHANIC_WALK_SECONDS) * (width + 30)) - 15
      drawMechanic(ctx, walked, floorY + 5, Math.floor(cycle * 4))
    }

    paintLift(ctx, centerX, floorY)
    drawCar(ctx, carId, centerX - CAR_WIDTH / 2, floorY + 14 - LIFT_RAISE, { upgrades })
  }
}
