import { useEffect, useRef } from 'react'

import type { Ctx } from '../art/pixel'

export type PixelPainter = (ctx: Ctx, width: number, height: number, time: number) => void

interface PixelCanvasProps {
  className?: string
  /** Approximate internal height in art pixels. The zoom is always a whole number. */
  artHeight: number
  /** Minimum internal width, so wide sprites are never cropped. */
  minArtWidth?: number
  animated?: boolean
  paint: PixelPainter
  label?: string
}

export const PixelCanvas = ({
  className = '', artHeight, minArtWidth = 0, animated = false, paint, label,
}: PixelCanvasProps) => {
  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const paintRef = useRef(paint)
  const redrawRef = useRef<() => void>(() => {})

  useEffect(() => {
    paintRef.current = paint
    if (!animated) redrawRef.current()
  }, [paint, animated])

  useEffect(() => {
    const frame = frameRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!frame || !canvas || !ctx) return undefined
    let handle = 0

    const draw = (): void => {
      if (canvas.width === 0 || canvas.height === 0) return
      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      paintRef.current(ctx, canvas.width, canvas.height, performance.now() / 1000)
    }
    const resize = (): void => {
      const byHeight = Math.round(frame.clientHeight / artHeight)
      const byWidth = minArtWidth > 0 ? Math.floor(frame.clientWidth / minArtWidth) : byHeight
      const zoom = Math.max(1, Math.min(byHeight, byWidth))
      canvas.width = Math.ceil(frame.clientWidth / zoom)
      canvas.height = Math.ceil(frame.clientHeight / zoom)
      canvas.style.width = `${canvas.width * zoom}px`
      canvas.style.height = `${canvas.height * zoom}px`
      draw()
    }
    const loop = (): void => {
      draw()
      handle = requestAnimationFrame(loop)
    }

    redrawRef.current = draw
    const observer = new ResizeObserver(resize)
    observer.observe(frame)
    resize()
    if (animated) handle = requestAnimationFrame(loop)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(handle)
    }
  }, [animated, artHeight, minArtWidth])

  return (
    <div
      ref={frameRef}
      className={`pixel-canvas ${className}`}
      {...(label === undefined ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
    >
      <canvas ref={canvasRef} />
    </div>
  )
}
