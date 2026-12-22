import { useGSAP } from '@gsap/react'
import { ArrowDownTrayIcon } from '@heroicons/react/24/solid'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { SplitText } from 'gsap/dist/SplitText'
import React, { useRef } from 'react'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

const facts = [
  { label: 'Studying', value: 'BSc Computer Science, University of Dar es Salaam' },
  { label: 'Building', value: 'MicroBank Performer and Church Presenter' },
  { label: 'Based in', value: 'Dar es Salaam, Tanzania' },
]

const About = () => {
  const section = useRef<HTMLElement>(null)
  const statement = useRef<HTMLParagraphElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // aria is off because the words stay in the page as normal, readable text.
      const split = SplitText.create(statement.current, { type: 'words', tag: 'span', aria: 'none' })

      gsap.fromTo(split.words, { opacity: 0.2 }, {
        opacity: 1,
        ease: 'none',
        stagger: 0.5,
        scrollTrigger: { trigger: statement.current, start: 'top 75%', end: 'bottom 50%', scrub: 0.4 },
      })

      return () => split.revert()
    })
  }, { scope: section })

  return (
    <section ref={section} id='about' aria-labelledby='about-heading' className='bg-[#05070a] py-28 font-mono text-white lg:py-48'>
        <div className='mx-auto w-[88%] max-w-[1400px]'>
            <h2 id='about-heading' className='text-xl text-[#55e6a5] md:text-2xl'>About me</h2>
            <p ref={statement} className='mt-8 max-w-[24ch] font-display text-[1.7rem] font-semibold leading-[1.35] sm:text-4xl sm:leading-[1.3] lg:text-[min(4vw,3.6rem)] lg:leading-[1.25]'>
                I build software for people with a job to do: loan officers closing the month, and church teams
                running a Sunday service. Both apps keep working when the internet doesn&apos;t.
            </p>

            <div className='mt-20 grid gap-14 lg:mt-28 lg:grid-cols-2 lg:gap-24'>
                <div>
                    <p className='max-w-[52ch] leading-relaxed text-slate-300'>
                        I started with web apps in 2024, an online shop and a messenger, then moved on to desktop
                        software with Rust and Electron. I&apos;m still a student, and still picking up new tools
                        with every project.
                    </p>
                    <a href='/cv/CV_kelvin.pdf' download='CV_Kelvin.pdf'
                    className='mt-6 inline-flex items-center gap-2 py-2 underline decoration-slate-500 underline-offset-8 transition-colors hover:text-[#55e6a5]'>
                        Download CV
                        <ArrowDownTrayIcon className='h-5 w-5' />
                    </a>
                </div>
                <dl className='space-y-6'>
                    {facts.map(({ label, value }) => (
                        <div key={label} className='grid gap-1 sm:grid-cols-[8rem_1fr]'>
                            <dt className='text-slate-400'>{label}</dt>
                            <dd>{value}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </div>
    </section>
  )
}

export default About
