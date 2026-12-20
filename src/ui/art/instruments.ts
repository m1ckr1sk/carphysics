import { MAX_RPM, SHIFT_WINDOWS } from '../../game/race/shiftWindows'
import type { StartLight } from '../../game/race/startSequence'
import type { UpgradeCategory } from '../../data/upgrades/upgrades'

import { PALETTE } from './palette'
import { disc, line, rect, text, type Ctx } from './pixel'

const START_ANGLE = Math.PI * 0.75
const SWEEP = Math.PI * 1.5

export const rpmZoneColor = (rpm: number): string => {
  if (rpm > SHIFT_WINDOWS.goodMaxRpm) return PALETTE.red
  if (rpm > SHIFT_WINDOWS.perfectMaxRpm) return PALETTE.orange
  if (rpm >= SHIFT_WINDOWS.perfectMinRpm) return PALETTE.green
  if (rpm >= SHIFT_WINDOWS.goodMinRpm) return PALETTE.yellow
  return PALETTE.silver
}

/** Draws the tachometer with the engine's real shift windows marked on the dial. */
export const drawTachometer = (ctx: Ctx, size: number, rpm: number): void => {
  const center = Math.floor(size / 2)
  const radius = center - 1
  const at = (value: number, distance: number): readonly [number, number] => {
    const angle = START_ANGLE + (value / MAX_RPM) * SWEEP
    return [center + Math.cos(angle) * distance, center + Math.sin(angle) * distance]
  }
  disc(ctx, PALETTE.ink, center, center, radius)
  disc(ctx, PALETTE.silver, center, center, radius - 1)
  disc(ctx, PALETTE.gunmetal, center, center, radius - 3)
  disc(ctx, '#121417', center, center, radius - 4)
  for (let value = 0; value <= MAX_RPM; value += 60) {
    line(ctx, rpmZoneColor(value), at(value, radius - 8), at(value, radius - (value >= SHIFT_WINDOWS.goodMinRpm ? 5 : 7)))
  }
  for (let thousand = 0; thousand <= MAX_RPM / 1000; thousand += 1) {
    line(ctx, PALETTE.chrome, at(thousand * 1000, radius - 10), at(thousand * 1000, radius - 7))
    if (thousand % 3 === 0) {
      const [x, y] = at(thousand * 1000, radius - 14)
      text(ctx, PALETTE.chrome, String(thousand), x - 1, y - 2)
    }
  }
  text(ctx, PALETTE.silver, 'RPM', center - 5, center + 9)
  const tip = at(rpm, radius - 7)
  line(ctx, PALETTE.orange, [center, center], tip)
  line(ctx, PALETTE.orange, [center + 1, center], tip)
  disc(ctx, PALETTE.silver, center, center, 3)
  rect(ctx, PALETTE.chrome, center - 1, center - 2, 2, 1)
}

export const START_LAMP_ART_SIZE = 20

const START_LAMP_COLORS: Record<StartLight, readonly [lit: string, glow: string, dark: string]> = {
  red: [PALETTE.red, '#ff8a6a', '#3a1719'],
  amber: [PALETTE.orange, PALETTE.cream, '#3d2610'],
  green: [PALETTE.green, '#d3ffd0', '#163a1a'],
}

export const drawStartLamp = (ctx: Ctx, light: StartLight, isLit: boolean): void => {
  const [lit, glow, dark] = START_LAMP_COLORS[light]
  disc(ctx, PALETTE.ink, 10, 10, 9)
  disc(ctx, isLit ? lit : dark, 10, 10, 7)
  if (isLit) {
    disc(ctx, glow, 9, 9, 3)
    rect(ctx, PALETTE.chrome, 7, 6, 3, 2)
  }
  // Hood over the lens.
  rect(ctx, PALETTE.gunmetalDark, 3, 1, 14, 2)
}

export const SOUND_ICON_ART_SIZE = 20

/** A speaker, with a note for music, waves for effects only, or a cross when muted. */
export const drawSoundIcon = (ctx: Ctx, mode: 'all' | 'effects' | 'off'): void => {
  const { chrome, yellow, red } = PALETTE
  rect(ctx, chrome, 1, 7, 4, 6)
  for (let i = 0; i < 4; i += 1) rect(ctx, chrome, 5 + i, 6 - i, 1, 8 + i * 2)
  if (mode === 'off') {
    line(ctx, red, [12, 7], [18, 13])
    line(ctx, red, [12, 13], [18, 7])
    line(ctx, red, [13, 7], [19, 13])
    line(ctx, red, [13, 13], [19, 7])
  } else if (mode === 'effects') {
    rect(ctx, yellow, 11, 8, 1, 4)
    rect(ctx, yellow, 14, 6, 1, 8)
    rect(ctx, yellow, 17, 4, 1, 12)
  } else {
    rect(ctx, yellow, 13, 4, 1, 10)
    rect(ctx, yellow, 18, 4, 1, 9)
    rect(ctx, yellow, 13, 3, 6, 2)
    rect(ctx, yellow, 11, 13, 3, 3)
    rect(ctx, yellow, 16, 12, 3, 3)
  }
}

/** Component icons on a 24x24 grid. */
export const drawUpgradeIcon = (ctx: Ctx, category: UpgradeCategory): void => {
  const { ink, silver, chrome, gunmetal, orange, red, nitrous, steel, yellow } = PALETTE
  if (category === 'engine') {
    rect(ctx, ink, 5, 1, 14, 11)
    rect(ctx, silver, 6, 2, 12, 9)
    rect(ctx, chrome, 7, 2, 3, 9)
    rect(ctx, ink, 6, 4, 12, 1)
    rect(ctx, ink, 6, 6, 12, 1)
    rect(ctx, ink, 9, 10, 6, 9)
    rect(ctx, steel, 10, 8, 4, 10)
    disc(ctx, ink, 12, 19, 4)
    disc(ctx, orange, 12, 19, 3)
    disc(ctx, ink, 12, 19, 1)
  } else if (category === 'traction') {
    disc(ctx, ink, 12, 12, 11)
    disc(ctx, gunmetal, 12, 12, 9)
    disc(ctx, ink, 12, 12, 7)
    disc(ctx, silver, 12, 12, 6)
    line(ctx, ink, [7, 12], [17, 12])
    line(ctx, ink, [12, 7], [12, 17])
    disc(ctx, orange, 12, 12, 1)
  } else if (category === 'transmission') {
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2
      rect(ctx, silver, 12 + Math.cos(angle) * 9 - 2, 12 + Math.sin(angle) * 9 - 2, 4, 4)
    }
    disc(ctx, steel, 12, 12, 8)
    disc(ctx, chrome, 12, 12, 6)
    disc(ctx, steel, 12, 12, 5)
    disc(ctx, ink, 12, 12, 3)
  } else if (category === 'nitrous') {
    rect(ctx, ink, 6, 5, 12, 18)
    rect(ctx, nitrous, 7, 6, 10, 16)
    rect(ctx, chrome, 8, 6, 2, 16)
    rect(ctx, yellow, 7, 12, 10, 4)
    rect(ctx, silver, 10, 1, 4, 5)
  } else {
    rect(ctx, ink, 1, 5, 22, 6)
    rect(ctx, red, 2, 6, 20, 4)
    rect(ctx, silver, 6, 11, 2, 9)
    rect(ctx, silver, 16, 11, 2, 9)
    rect(ctx, steel, 3, 19, 18, 3)
  }
}
