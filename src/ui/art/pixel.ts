export type Ctx = CanvasRenderingContext2D
export type Point = readonly [x: number, y: number]

const BAYER_4X4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

/** 3x5 signage font: each glyph is five rows of three bits. */
const GLYPHS: Record<string, string> = {
  A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553',
  H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555',
  O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557',
  V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247',
  '0': '75557', '1': '26227', '2': '71747', '3': '71317', '4': '55711', '5': '74717',
  '6': '74757', '7': '71122', '8': '75757', '9': '75717', '/': '11244', ' ': '00000',
}

export const GLYPH_ADVANCE = 4

export const rect = (ctx: Ctx, color: string, x: number, y: number, w: number, h: number): void => {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

export const disc = (ctx: Ctx, color: string, cx: number, cy: number, r: number): void => {
  ctx.fillStyle = color
  for (let dy = -r; dy <= r; dy += 1) {
    const half = Math.floor(Math.sqrt((r + 0.4) ** 2 - dy * dy))
    ctx.fillRect(Math.round(cx) - half, Math.round(cy) + dy, half * 2 + 1, 1)
  }
}

export const line = (ctx: Ctx, color: string, from: Point, to: Point): void => {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]))))
  ctx.fillStyle = color
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    ctx.fillRect(Math.round(from[0] + (to[0] - from[0]) * t), Math.round(from[1] + (to[1] - from[1]) * t), 1, 1)
  }
}

/** Ordered dither, so tones blend without smooth gradients. Density runs 0 to 1. */
export const dither = (
  ctx: Ctx, color: string, x: number, y: number, w: number, h: number,
  density: number | ((px: number, py: number) => number),
): void => {
  ctx.fillStyle = color
  for (let py = Math.round(y); py < y + h; py += 1) {
    for (let px = Math.round(x); px < x + w; px += 1) {
      const threshold = (BAYER_4X4[(py & 3) * 4 + (px & 3)] + 0.5) / 16
      const level = typeof density === 'number' ? density : density(px - x, py - y)
      if (level > threshold) {
        ctx.fillRect(px, py, 1, 1)
      }
    }
  }
}

export const isInside = (points: readonly Point[], x: number, y: number): boolean => {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [xi, yi] = points[i]
    const [xj, yj] = points[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside
    }
  }
  return inside
}

export const text = (ctx: Ctx, color: string, value: string, x: number, y: number, scale = 1): void => {
  ctx.fillStyle = color
  Array.from(value).forEach((char, index) => {
    Array.from(GLYPHS[char] ?? GLYPHS[' ']).forEach((bits, row) => {
      for (let column = 0; column < 3; column += 1) {
        if (Number(bits) & (4 >> column)) {
          ctx.fillRect(
            Math.round(x) + (index * GLYPH_ADVANCE + column) * scale, Math.round(y) + row * scale, scale, scale,
          )
        }
      }
    })
  })
}

/** Paints static art once so it can be blitted every frame. */
export const makeLayer = (width: number, height: number, paint: (ctx: Ctx) => void): HTMLCanvasElement => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx) {
    paint(ctx)
  }
  return canvas
}

export const tileLayer = (
  ctx: Ctx, layer: HTMLCanvasElement, scroll: number, y: number, viewWidth: number,
): void => {
  const start = -(Math.round(scroll) % layer.width)
  for (let x = start; x < viewWidth; x += layer.width) {
    ctx.drawImage(layer, x, Math.round(y))
  }
}

/** Repeatable pseudo-random value from 0 to 1, for scenery only. */
export const noise = (seed: number): number => {
  const value = Math.sin(seed * 127.1) * 43758.5453
  return value - Math.floor(value)
}
