import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import Image, { type ImageProps } from 'next/image'
import React, { forwardRef, useImperativeHandle, useRef } from 'react'

gsap.registerPlugin(useGSAP)

export interface SignalImageHandle {
  /** Sharpens the picture from coarse blocks. Does nothing when motion is reduced. */
  tuneIn: () => void
}

interface Props extends Omit<ImageProps, 'fill'> {
  /** Size and shape of the frame. */
  frameClassName: string
  /** Wait for tuneIn() to be called instead of starting when scrolled into view. */
  manual?: boolean
}

// Blocks across the picture at each step.
const STEPS = [12, 20, 34, 60, 110, 200]
const MAX_TILT = 5

/** Draws the image where `object-fit: cover` puts it, so the canvas lines up with the real one. */
const drawCover = (ctx: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number, shift = 0) => {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
  const drawnWidth = image.naturalWidth * scale
  const drawnHeight = image.naturalHeight * scale
  const [x, y] = getComputedStyle(image).objectPosition.split(' ').map((value) => parseFloat(value) / 100)
  ctx.drawImage(image, (width - drawnWidth) * x + shift, (height - drawnHeight) * y, drawnWidth, drawnHeight)
}

/*
 * The real image is always there. The effects are drawn on a canvas above it,
 * so without JavaScript, or with reduced motion, it is a normal picture.
 */
const SignalImage = forwardRef<SignalImageHandle, Props>(({ frameClassName, manual = false, alt, ...imageProps }, ref) => {
  const wrapper = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const start = useRef<() => void>(() => {})

  useImperativeHandle(ref, () => ({ tuneIn: () => start.current() }), [])

  useGSAP(() => {
    const mm = gsap.matchMedia()

    mm.add({
      motion: '(prefers-reduced-motion: no-preference)',
      mouse: '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',
    }, (context) => {
      const wrapperEl = wrapper.current
      const canvasEl = canvas.current
      const image = wrapperEl?.querySelector('img')
      const ctx = canvasEl?.getContext('2d')
      if (!context.conditions?.motion || !wrapperEl || !canvasEl || !image || !ctx) return

      const isLoaded = () => image.complete && image.naturalWidth > 0
      const clear = () => { ctx.clearRect(0, 0, canvasEl.width, canvasEl.height) }
      let tuned = false
      let animation: gsap.core.Tween | undefined

      const drawBlocks = (step: number) => {
        canvasEl.width = STEPS[step]
        canvasEl.height = Math.max(1, Math.round(STEPS[step] * wrapperEl.clientHeight / wrapperEl.clientWidth))
        drawCover(ctx, image, canvasEl.width, canvasEl.height)
      }

      const tuneIn = () => {
        if (tuned || !isLoaded()) return
        tuned = true
        const progress = { step: 0 }
        let drawn = -1
        animation = gsap.to(progress, {
          step: STEPS.length,
          duration: 1,
          ease: 'none',
          onUpdate: () => {
            const step = Math.floor(progress.step)
            if (step === drawn || step >= STEPS.length) return
            drawn = step
            drawBlocks(step)
          },
          onComplete: clear,
        })
      }
      start.current = tuneIn

      let observer: IntersectionObserver | undefined
      let inView = false
      const onLoad = () => {
        if (tuned) return
        drawBlocks(0)
        if (inView) tuneIn()
      }
      if (!manual) {
        observer = new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting
          if (inView) tuneIn()
        }, { threshold: 0.35 })
        observer.observe(wrapperEl)
        image.addEventListener('load', onLoad)
        if (isLoaded()) onLoad()
      }

      // A few strips of the picture slip sideways for a moment.
      const glitch = () => {
        if (!isLoaded() || animation?.isActive()) return
        const ratio = Math.min(window.devicePixelRatio, 2)
        const width = canvasEl.width = Math.round(wrapperEl.clientWidth * ratio)
        const height = canvasEl.height = Math.round(wrapperEl.clientHeight * ratio)
        const progress = { frame: 0 }
        let drawn = -1
        animation = gsap.to(progress, {
          frame: 5,
          duration: 0.4,
          ease: 'none',
          onUpdate: () => {
            const current = Math.floor(progress.frame)
            if (current === drawn) return
            drawn = current
            clear()
            const strength = 1 - progress.frame / 5
            for (let strip = 0; strip < 6; strip++) {
              ctx.save()
              ctx.beginPath()
              ctx.rect(0, gsap.utils.random(0, height * 0.95), width, gsap.utils.random(0.02, 0.09) * height)
              ctx.clip()
              drawCover(ctx, image, width, height, gsap.utils.random(-0.06, 0.06) * width * strength)
              ctx.restore()
            }
          },
          onComplete: clear,
        })
      }

      const tilt = context.conditions.mouse && {
        x: gsap.quickTo(frame.current, 'rotationX', { duration: 0.6, ease: 'power3.out' }),
        y: gsap.quickTo(frame.current, 'rotationY', { duration: 0.6, ease: 'power3.out' }),
      }
      // The wrapper itself never tilts, so its edges stay steady under the pointer.
      const onMove = (event: PointerEvent) => {
        if (!tilt) return
        const box = wrapperEl.getBoundingClientRect()
        tilt.x((0.5 - (event.clientY - box.top) / box.height) * 2 * MAX_TILT)
        tilt.y(((event.clientX - box.left) / box.width - 0.5) * 2 * MAX_TILT)
      }
      const onLeave = () => {
        if (!tilt) return
        tilt.x(0)
        tilt.y(0)
      }
      if (tilt) {
        wrapperEl.addEventListener('pointerenter', glitch)
        wrapperEl.addEventListener('pointermove', onMove)
        wrapperEl.addEventListener('pointerleave', onLeave)
      }

      return () => {
        start.current = () => {}
        observer?.disconnect()
        image.removeEventListener('load', onLoad)
        wrapperEl.removeEventListener('pointerenter', glitch)
        wrapperEl.removeEventListener('pointermove', onMove)
        wrapperEl.removeEventListener('pointerleave', onLeave)
        animation?.kill()
        clear()
      }
    })
  }, { scope: wrapper })

  return (
    <div ref={wrapper} data-picture className={`relative [perspective:1100px] ${frameClassName}`}>
        <div ref={frame} className='absolute inset-0 overflow-hidden rounded-2xl bg-slate-800 lg:rounded-3xl'>
            <div data-picture-layer className='absolute inset-0'>
                <Image {...imageProps} alt={alt} fill />
                <canvas ref={canvas} aria-hidden='true' className='pointer-events-none absolute inset-0 h-full w-full [image-rendering:pixelated]' />
            </div>
        </div>
    </div>
  )
})

SignalImage.displayName = 'SignalImage'

export default SignalImage
