import { useGSAP } from '@gsap/react'
import { ArrowDownTrayIcon } from '@heroicons/react/24/solid'
import gsap from 'gsap'
import { ScrambleTextPlugin } from 'gsap/dist/ScrambleTextPlugin'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { SplitText } from 'gsap/dist/SplitText'
import React, { useRef } from 'react'
import SignalGrid, { type SignalGridHandle } from './SignalGrid'
import SignalImage, { type SignalImageHandle } from './SignalImage'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin)

const ROLES = ['Software Developer', 'Web Developer', 'Computer Scientist', 'Graphic Designer']
const SYMBOLS = '01<>/[]{}#*+=~'

const Alien = () => {
  const hero = useRef<HTMLElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const name = useRef<HTMLHeadingElement>(null)
  const role = useRef<HTMLSpanElement>(null)
  const photo = useRef<HTMLDivElement>(null)
  const picture = useRef<SignalImageHandle>(null)
  const grid = useRef<SignalGridHandle>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', (context) => {
      let cancelled = false

      const play = () => {
        // The CSS failsafe already uncovered the page, so don't hide it again.
        const introVisible = !!intro.current && getComputedStyle(intro.current).visibility !== 'hidden'

        const roles = gsap.timeline({ paused: true, repeat: -1 })
        ROLES.forEach((_, index) => {
          roles.to(role.current, {
            duration: 1,
            scrambleText: { text: ROLES[(index + 1) % ROLES.length], chars: SYMBOLS, speed: 0.5 },
          }, '+=1.8')
        })

        if (introVisible) {
          const split = SplitText.create(name.current, { type: 'chars', mask: 'chars' })
          const progress = { value: 0 }

          gsap.timeline({ onComplete: () => { roles.play() } })
            .to(progress, {
              value: 100,
              duration: 0.8,
              ease: 'power2.inOut',
              onUpdate: () => {
                if (counter.current) counter.current.textContent = String(Math.round(progress.value)).padStart(3, '0')
              },
            })
            .to(intro.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'expo.inOut' })
            .set(intro.current, { display: 'none' })
            .addLabel('reveal', '-=0.35')
            .from(split.chars, { yPercent: 110, duration: 0.9, stagger: 0.06, ease: 'expo.out' }, 'reveal')
            .fromTo(photo.current, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut', clearProps: 'clipPath' }, 'reveal')
            .call(() => { picture.current?.tuneIn() }, undefined, 'reveal+=0.3')
            .from('[data-picture-layer]', { scale: 1.3, duration: 1.5, ease: 'power3.out' }, 'reveal+=0.2')
            .from(role.current, { duration: 1, scrambleText: { text: '', chars: SYMBOLS, speed: 0.5 } }, 'reveal+=0.4')
            .from('[data-rise]', { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' }, 'reveal+=0.5')
            .call(() => {
              const box = photo.current?.getBoundingClientRect()
              if (box) grid.current?.ripple(box.left + box.width / 2, box.top + box.height / 2)
            }, undefined, 'reveal+=0.6')
        } else {
          roles.play()
        }

        gsap.timeline({
          scrollTrigger: {
            trigger: hero.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
            onLeave: () => { roles.pause() },
            onEnterBack: () => { roles.play() },
          },
        })
          .to('[data-name-layer]', { yPercent: -35, ease: 'none' }, 0)
          .to('[data-photo-layer]', { yPercent: 8, ease: 'none' }, 0)
      }

      // Letters must be measured in the final font, but never wait long for it.
      const fontTimeout = new Promise((resolve) => setTimeout(resolve, 1500))
      Promise.race([document.fonts.ready, fontTimeout]).then(() => {
        if (!cancelled) context.add(play)
      })

      return () => { cancelled = true }
    })
  }, { scope: hero })

  return (
    <section ref={hero} id='home' className='relative overflow-hidden bg-[#05070a] font-mono text-white'>
        <SignalGrid ref={grid} />

        <div ref={intro} aria-hidden='true'
        className='signal-intro fixed inset-0 z-[60] flex items-end justify-between bg-[#55e6a5] p-[6%] text-[#05070a] motion-reduce:hidden'>
            <span className='text-sm'>Finding signal</span>
            <span ref={counter} className='font-display text-6xl font-semibold tabular-nums md:text-8xl'>000</span>
        </div>

        <div className='relative mx-auto grid min-h-[100svh] w-[88%] max-w-[1400px] items-center gap-12 pb-12 pt-28 lg:grid-cols-[1.6fr_1fr]'>
            <div>
                <p data-rise className='text-base text-slate-300'>Hi, I&apos;m</p>
                <div data-name-layer>
                    <h1 ref={name} className='mt-2 whitespace-nowrap font-display text-[15vw] font-bold leading-[1.1] lg:text-[min(9.4vw,8.6rem)]'>
                        KELVIN
                    </h1>
                </div>
                <p className='mt-4 min-h-[1.5em] text-xl text-[#55e6a5] md:text-3xl'>
                    <span className='sr-only'>{ROLES.join(', ')}</span>
                    <span ref={role} aria-hidden='true'>{ROLES[0]}</span>
                </p>
                <p data-rise className='mt-6 max-w-[52ch] text-base leading-relaxed text-slate-300'>
                    I build desktop and web apps, and design the graphics and video adverts that introduce them.
                    I currently work at Capstone Auditors International.
                </p>
                <div data-rise className='mt-10 flex flex-wrap items-center gap-x-8 gap-y-4'>
                    <a href='#projects' className='rounded-xl bg-[#55e6a5] px-7 py-4 font-semibold text-[#05070a] transition-colors hover:bg-yellow-400'>
                        See my projects
                    </a>
                    <a href='/cv/CV_kelvin.pdf' download='CV_Kelvin.pdf'
                    className='flex items-center gap-2 py-4 underline decoration-slate-500 underline-offset-8 transition-colors hover:text-[#55e6a5]'>
                        Download CV
                        <ArrowDownTrayIcon className='h-5 w-5' />
                    </a>
                </div>
            </div>

            <div data-photo-layer>
                <div ref={photo}>
                    <SignalImage ref={picture} manual frameClassName='aspect-[4/3] lg:aspect-[4/5]'
                    src='/images/me1.jpg' alt='Kelvin playing a keyboard outdoors at sunset' preload
                    sizes='(min-width: 1024px) 34vw, 88vw' className='object-cover object-[38%_35%]' />
                </div>
                <p data-rise className='mt-3 flex justify-between text-sm text-slate-400'>
                    <span>Dar es Salaam, Tanzania</span>
                    <span>6.79° S, 39.21° E</span>
                </p>
            </div>
        </div>
    </section>
  )
}

export default Alien
