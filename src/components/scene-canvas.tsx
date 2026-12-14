'use client'

import { useEffect, useRef } from 'react'
import { SceneRenderer, type Scene } from '@/lib/scene-renderer'

export interface Animation {
  /** Names of the steps the animation walks through. */
  levels: string[]
  /** The scene at time t (seconds), leaning by the pointer's tilt. */
  frame(
    t: number,
    tilt: { yaw: number; pitch: number },
  ): { scene: Scene; level: number }
  /** The moment drawn when the visitor prefers reduced motion. */
  still: number
}

/**
 * Runs an Animation on a canvas: pauses off screen and in background tabs,
 * draws one still frame for reduced motion, follows theme changes, and leans
 * the scene toward the pointer.
 */
export function SceneCanvas({
  animation,
  fog,
  onLevel,
  className,
}: {
  animation: Animation
  /** CSS variable of the color distant shapes fade toward. */
  fog: string
  onLevel?: (level: number) => void
  className?: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onLevelRef = useRef(onLevel)
  useEffect(() => {
    onLevelRef.current = onLevel
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const renderer = new SceneRenderer(canvas, fog)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const tilt = { yaw: 0, pitch: 0, targetYaw: 0, targetPitch: 0 }
    let clock = animation.still
    let last = 0
    let frameId = 0
    let running = false
    let onScreen = false
    let level = -1

    function draw() {
      const frame = animation.frame(clock, tilt)
      renderer.render(frame.scene)
      if (frame.level !== level) {
        level = frame.level
        onLevelRef.current?.(level)
      }
    }

    function step(now: number) {
      clock += Math.min(0.05, (now - last) / 1000)
      last = now
      tilt.yaw += (tilt.targetYaw - tilt.yaw) * 0.08
      tilt.pitch += (tilt.targetPitch - tilt.pitch) * 0.08
      draw()
      frameId = requestAnimationFrame(step)
    }

    function update() {
      const shouldRun = onScreen && !document.hidden && !reducedMotion.matches
      if (shouldRun && !running) {
        running = true
        last = performance.now()
        frameId = requestAnimationFrame(step)
      } else if (!shouldRun && running) {
        running = false
        cancelAnimationFrame(frameId)
      }
      if (reducedMotion.matches) clock = animation.still
      if (!running) draw()
    }

    function onMove(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect()
      tilt.targetYaw = ((event.clientX - rect.left) / rect.width - 0.5) * 0.6
      tilt.targetPitch = ((event.clientY - rect.top) / rect.height - 0.5) * 0.3
    }
    function onLeave() {
      tilt.targetYaw = 0
      tilt.targetPitch = 0
    }

    const resizeObserver = new ResizeObserver(() => {
      renderer.resize()
      draw()
    })
    resizeObserver.observe(canvas)
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      update()
    })
    visibility.observe(canvas)
    const themeObserver = new MutationObserver(() => {
      renderer.readTheme()
      if (!running) draw()
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('pointercancel', onLeave)
    document.addEventListener('visibilitychange', update)
    reducedMotion.addEventListener('change', update)
    renderer.resize()
    update()

    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      visibility.disconnect()
      themeObserver.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointercancel', onLeave)
      document.removeEventListener('visibilitychange', update)
      reducedMotion.removeEventListener('change', update)
    }
  }, [animation, fog])

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}
