import { useGSAP } from '@gsap/react'
import { ArrowUpRightIcon } from '@heroicons/react/24/solid'
import gsap from 'gsap'
import { Physics2DPlugin } from 'gsap/dist/Physics2DPlugin'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { SplitText } from 'gsap/dist/SplitText'
import React, { useRef, useState } from 'react'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Physics2DPlugin)

const EMAIL = 'kelvinmaganigani@gmail.com'
const PHONE = { label: '+255 741 334 181', href: 'tel:+255741334181' }

const linkStyle = 'underline decoration-slate-600 underline-offset-8 transition-colors hover:text-[#55e6a5]'

const Contact = () => {
  const section = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  useGSAP(() => {
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', (context) => {
      const headingEl = heading.current
      if (!headingEl) return
      const split = SplitText.create(headingEl, { type: 'words,chars' })
      let busy = true
      let scatterTimeline: gsap.core.Timeline | undefined

      const settle = { x: 0, y: 0, rotation: 0, autoAlpha: 1, duration: 1.4, ease: 'elastic.out(1, 0.6)', stagger: { each: 0.03, from: 'random' as const } }

      const dropIn = gsap.fromTo(split.chars, {
        x: () => gsap.utils.random(-160, 160),
        y: () => gsap.utils.random(-220, -80),
        rotation: () => gsap.utils.random(-120, 120),
        autoAlpha: 0,
      }, { ...settle, paused: true, onComplete: () => { busy = false } })

      const play = () => {
        scatterTimeline?.kill()
        busy = true
        dropIn.invalidate().restart()
      }
      const reset = () => {
        scatterTimeline?.kill()
        busy = true
        dropIn.pause(0)
      }

      // Replays every time the heading comes back into view, from either direction.
      ScrollTrigger.create({
        trigger: headingEl,
        start: 'top 85%',
        end: 'bottom top',
        onEnter: play,
        onEnterBack: play,
        onLeave: reset,
        onLeaveBack: reset,
      })

      // Letters fly away from the point that was clicked, then come back.
      const scatter = (event: MouseEvent) => {
        if (busy) return
        busy = true
        context.add(() => {
          scatterTimeline = gsap.timeline({ onComplete: () => { busy = false } })
            .to(split.chars, {
              duration: 1.3,
              rotation: () => gsap.utils.random(-360, 360),
              physics2D: {
                velocity: () => gsap.utils.random(450, 900),
                angle: (_index: number, char: Element) => {
                  const box = char.getBoundingClientRect()
                  const away = box.left + box.width / 2 - event.clientX
                  return -90 + gsap.utils.clamp(-70, 70, away / 5) + gsap.utils.random(-12, 12)
                },
                gravity: 1500,
              },
            })
            .to(split.chars, settle)
        })
      }
      headingEl.addEventListener('click', scatter)

      return () => {
        headingEl.removeEventListener('click', scatter)
        split.revert()
      }
    })
  }, { scope: section })

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('failed')
    }
    setTimeout(() => setCopyStatus('idle'), 2500)
  }

  return (
    <footer ref={section} id='contacts' className='overflow-clip bg-[#05070a] pt-28 font-mono text-white lg:pt-48'>
        <div className='mx-auto w-[88%] max-w-[1400px]'>
            <h2 ref={heading} className='w-fit select-none whitespace-nowrap font-display text-[12.5vw] font-bold leading-[1.15] text-[#55e6a5] motion-safe:cursor-pointer 2xl:text-[11rem]'>
                Let&apos;s talk
            </h2>

            <div className='mt-14 grid gap-14 lg:mt-20 lg:grid-cols-2 lg:gap-24'>
                <div>
                    <p className='max-w-[44ch] leading-relaxed text-slate-300'>
                        Have a project in mind, or a question about something I&apos;ve built? Email is the best way to reach me.
                    </p>
                    <a href={`mailto:${EMAIL}`} className={`mt-8 inline-block break-all text-lg sm:text-2xl ${linkStyle}`}>{EMAIL}</a>
                    <div className='mt-8'>
                        <button type='button' onClick={copyEmail}
                        className='rounded-xl bg-[#55e6a5] px-7 py-4 font-semibold text-[#05070a] transition-colors hover:bg-yellow-400'>
                            Copy email
                        </button>
                        <span role='status' className='ml-4 text-sm text-slate-300'>
                            {copyStatus === 'copied' && 'Copied'}
                            {copyStatus === 'failed' && 'Couldn\'t copy. Select the address above instead.'}
                        </span>
                    </div>
                </div>

                <dl className='space-y-6'>
                    <div className='grid gap-1 sm:grid-cols-[8rem_1fr]'>
                        <dt className='text-slate-400'>Phone</dt>
                        <dd><a href={PHONE.href} className={linkStyle}>{PHONE.label}</a></dd>
                    </div>
                    <div className='grid gap-1 sm:grid-cols-[8rem_1fr]'>
                        <dt className='text-slate-400'>GitHub</dt>
                        <dd>
                            <a href='https://github.com/Alien2002' target='_blank' rel='noopener noreferrer' className={`inline-flex items-center gap-2 ${linkStyle}`}>
                                Alien2002 <ArrowUpRightIcon className='h-4 w-4' />
                                <span className='sr-only'>(opens in a new tab)</span>
                            </a>
                        </dd>
                    </div>
                    <div className='grid gap-1 sm:grid-cols-[8rem_1fr]'>
                        <dt className='text-slate-400'>Based in</dt>
                        <dd>Dar es Salaam, Tanzania</dd>
                    </div>
                </dl>
            </div>

            <div className='mt-28 flex flex-wrap justify-between gap-4 border-t border-slate-800 py-8 text-sm text-slate-400'>
                <p>© 2026 Kelvin Maganigani</p>
                <a href='#home' className='transition-colors hover:text-[#55e6a5]'>Back to top</a>
            </div>
        </div>
    </footer>
  )
}

export default Contact
