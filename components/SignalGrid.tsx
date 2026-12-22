import gsap from 'gsap'
import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

export interface SignalGridHandle {
  /** Send a ripple through the dots from a point in viewport coordinates. */
  ripple: (clientX: number, clientY: number) => void
}

interface Dot { x: number; y: number; dx: number; dy: number; vx: number; vy: number }
interface Ripple { x: number; y: number; age: number }

const SPACING = 32
const POINTER_RADIUS = 140
const RIPPLE_SPEED = 900 // px per second
const RIPPLE_BAND = 70
const RIPPLE_LIFE = 1.8 // seconds

const SignalGrid = forwardRef<SignalGridHandle>(function SignalGrid(_props, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rippleRef = useRef<SignalGridHandle['ripple']>(() => {})

  useImperativeHandle(ref, () => ({ ripple: (x, y) => rippleRef.current(x, y) }), [])

  useEffect(() => {
    const canvas = canvasRef.current
    const area = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !area || !ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let dots: Dot[] = []
    let ripples: Ripple[] = []
    let pointer: { x: number; y: number } | null = null
    let width = 0
    let height = 0
    let running = false
    let visible = true

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = 'rgba(148, 190, 172, 0.24)'
      const moved: Dot[] = []
      for (const dot of dots) {
        if (Math.abs(dot.dx) + Math.abs(dot.dy) > 1) moved.push(dot)
        else ctx.fillRect(dot.x + dot.dx - 1, dot.y + dot.dy - 1, 2, 2)
      }
      ctx.fillStyle = '#55e6a5'
      for (const dot of moved) {
        const strength = Math.min(1, Math.hypot(dot.dx, dot.dy) / 26)
        const size = 2 + strength * 1.5
        ctx.globalAlpha = 0.25 + strength * 0.75
        ctx.fillRect(dot.x + dot.dx - size / 2, dot.y + dot.dy - size / 2, size, size)
      }
      ctx.globalAlpha = 1
    }

    const tick = (_time: number, deltaMs: number) => {
      const dt = Math.min(deltaMs / 1000, 1 / 30)
      ripples.forEach((ripple) => { ripple.age += dt })
      ripples = ripples.filter((ripple) => ripple.age < RIPPLE_LIFE)

      let active = ripples.length > 0
      for (const dot of dots) {
        // Spring back to the resting position.
        let ax = -dot.dx * 130
        let ay = -dot.dy * 130
        if (pointer) {
          const x = dot.x - pointer.x
          const y = dot.y - pointer.y
          const distance = Math.hypot(x, y)
          if (distance < POINTER_RADIUS && distance > 0.01) {
            const push = (1 - distance / POINTER_RADIUS) * 5200
            ax += (x / distance) * push
            ay += (y / distance) * push
          }
        }
        for (const ripple of ripples) {
          const x = dot.x - ripple.x
          const y = dot.y - ripple.y
          const distance = Math.hypot(x, y)
          const offset = Math.abs(distance - ripple.age * RIPPLE_SPEED)
          if (offset < RIPPLE_BAND && distance > 0.01) {
            const push = (1 - offset / RIPPLE_BAND) * (1 - ripple.age / RIPPLE_LIFE) * 4200
            ax += (x / distance) * push
            ay += (y / distance) * push
          }
        }
        const damping = Math.exp(-13 * dt)
        dot.vx = (dot.vx + ax * dt) * damping
        dot.vy = (dot.vy + ay * dt) * damping
        dot.dx += dot.vx * dt
        dot.dy += dot.vy * dt
        if (Math.abs(dot.vx) + Math.abs(dot.vy) > 0.5) active = true
      }
      draw()
      if (!active) stop()
    }

    const start = () => {
      if (running || !visible || reduceMotion.matches) return
      running = true
      gsap.ticker.add(tick)
    }
    const stop = () => {
      running = false
      gsap.ticker.remove(tick)
    }

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = area.clientWidth
      height = area.clientHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      dots = []
      for (let y = SPACING / 2; y < height; y += SPACING) {
        for (let x = SPACING / 2; x < width; x += SPACING) {
          dots.push({ x, y, dx: 0, dy: 0, vx: 0, vy: 0 })
        }
      }
      draw()
    }

    const toLocal = (clientX: number, clientY: number) => {
      const box = canvas.getBoundingClientRect()
      return { x: clientX - box.left, y: clientY - box.top }
    }
    rippleRef.current = (clientX, clientY) => {
      if (reduceMotion.matches) return
      ripples = [...ripples.slice(-3), { ...toLocal(clientX, clientY), age: 0 }]
      start()
    }
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointer = toLocal(event.clientX, event.clientY)
      start()
    }
    const onPointerLeave = () => {
      pointer = null
      start()
    }
    const onClick = (event: MouseEvent) => {
      // Keyboard activation of a link reports no position.
      if (event.detail > 0) rippleRef.current(event.clientX, event.clientY)
    }

    const resizeObserver = new ResizeObserver(resize)
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    resize()
    resizeObserver.observe(area)
    visibilityObserver.observe(area)
    area.addEventListener('pointermove', onPointerMove)
    area.addEventListener('pointerleave', onPointerLeave)
    area.addEventListener('click', onClick)

    return () => {
      stop()
      rippleRef.current = () => {}
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      area.removeEventListener('pointermove', onPointerMove)
      area.removeEventListener('pointerleave', onPointerLeave)
      area.removeEventListener('click', onClick)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden='true' className='pointer-events-none absolute inset-0 h-full w-full' />
})

export default SignalGrid
