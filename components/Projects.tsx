import { useGSAP } from '@gsap/react'
import { ArrowUpRightIcon } from '@heroicons/react/24/solid'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import Image from 'next/image'
import React, { useRef } from 'react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

interface Project {
  title: string
  description: string
  tech: string
  image: string
  alt: string
  status: string
  link?: string
  linkLabel?: string
  /** Shown in place of the link when there is nothing public to open. */
  note?: string
}

const projects: Project[] = [
  {
    title: 'MicroBank Performer',
    description: 'Desktop software for microfinance institutions. It handles clients, loans, savings and shares, and posts every transaction to a full general ledger.',
    tech: 'Tauri, Rust, React, TypeScript, SQLite',
    image: '/images/project-microbank.jpg',
    alt: 'MicroBank Performer portfolio at risk report, listing demo loans by days in arrears',
    status: 'In development since September 2025',
    note: 'Private project',
  },
  {
    title: 'Church Presenter',
    description: 'Puts scripture and songs on church screens and livestreams. I built it on the open-source app FreeShow, adding a scripture workspace, a service list and offline search by meaning in English and Swahili.',
    tech: 'Electron, Svelte, TypeScript',
    image: '/images/project-church-presenter.jpg',
    alt: 'Church Presenter scripture screen with John 3:16 selected and previewed on the output',
    status: 'Released for Windows, December 2026',
    link: 'https://github.com/Alien2002/church-presenter-releases/releases/latest',
    linkLabel: 'Download for Windows',
  },
  {
    title: 'E-shop',
    description: 'An online electronics store with accounts, a shopping cart and a payment gateway.',
    tech: 'React, Node.js, MongoDB',
    image: '/images/project-shop.jpg',
    alt: 'E-shop home page with product categories, a sale banner and a grid of phones and laptops',
    status: 'In progress, first released August 2024',
    note: 'Demo offline',
    // Returned a 500 error in December 2026. Once it is fixed, use this instead of the note:
    // link: 'https://alien-e-shop.vercel.app/',
  },
  {
    title: 'Messenger',
    description: 'A web chat app with user accounts, private conversations and image sharing.',
    tech: 'React, Node.js, MongoDB',
    image: '/images/project-messenger.jpg',
    alt: 'Messenger conversation view with a list of chats beside an open conversation',
    status: 'In progress, first released September 2024',
    link: 'https://messenger-app-ochre.vercel.app/',
  },
]

/*
 * The layout is a plain vertical list by default. On large screens the script sets
 * data-horizontal, which switches to a row that is pinned and moved sideways by scrolling.
 */
const Projects = () => {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)', () => {
      const sectionEl = section.current
      const trackEl = track.current
      if (!sectionEl || !trackEl) return

      sectionEl.dataset.horizontal = 'true'
      const distance = () => trackEl.scrollWidth - sectionEl.clientWidth

      const slide = gsap.to(trackEl, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      gsap.fromTo('[data-progress]', { scaleX: 0 }, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: sectionEl, start: 'top top', end: () => `+=${distance()}`, scrub: 0.6 },
      })

      // Each screenshot drifts inside its frame as the frame crosses the screen.
      gsap.utils.toArray<HTMLElement>('[data-shot]').forEach((shot) => {
        gsap.fromTo(shot, { xPercent: -3, scale: 1.08 }, {
          xPercent: 3,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: { trigger: shot.parentElement, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
        })
      })

      // Tabbing to a link in an off-screen panel scrolls the page until that panel is in view.
      const onFocusIn = (event: FocusEvent) => {
        const target = event.target as HTMLElement
        const panel = target.closest<HTMLElement>('[data-panel]')
        const trigger = slide.scrollTrigger
        if (!panel || !trigger || !target.matches(':focus-visible')) return
        const offset = panel.offsetLeft - (sectionEl.clientWidth - panel.offsetWidth) / 2
        window.scrollTo({ top: trigger.start + gsap.utils.clamp(0, distance(), offset) })
      }
      sectionEl.addEventListener('focusin', onFocusIn)

      return () => {
        sectionEl.removeEventListener('focusin', onFocusIn)
        delete sectionEl.dataset.horizontal
      }
    })
  }, { scope: section })

  return (
    // The id sits outside the pinned element so that #projects links always work.
    <div id='projects' className='bg-[#05070a] font-mono text-white'>
        <section ref={section} aria-labelledby='projects-heading'
        className='group relative overflow-clip py-24 data-[horizontal=true]:h-screen data-[horizontal=true]:py-0'>
            <div ref={track}
            className='relative mx-auto flex w-[88%] flex-col gap-20 group-data-[horizontal=true]:mx-0 group-data-[horizontal=true]:h-full group-data-[horizontal=true]:w-max group-data-[horizontal=true]:flex-row group-data-[horizontal=true]:items-center group-data-[horizontal=true]:gap-[8vw] group-data-[horizontal=true]:px-[6vw] group-data-[horizontal=true]:pt-16'>
                <div data-panel className='group-data-[horizontal=true]:w-[36vw]'>
                    <h2 id='projects-heading' className='font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-[4.2vw]'>
                        Things I&apos;ve built
                    </h2>
                    <p className='mt-6 max-w-[40ch] leading-relaxed text-slate-300'>
                        Desktop and web apps, from the database to the interface.
                    </p>
                </div>

                {projects.map(({ title, description, tech, image, alt, status, link, linkLabel, note }) => (
                    <article data-panel key={title} className='group-data-[horizontal=true]:w-[min(62vw,115vh)]'>
                        <div className='relative aspect-[1896/924] overflow-hidden bg-slate-800'>
                            <Image data-shot src={image} alt={alt} fill sizes='(min-width: 1024px) 70vw, 88vw' className='origin-top object-cover' />
                        </div>
                        <div className='mt-6 grid content-start gap-x-12 gap-y-4 group-data-[horizontal=true]:min-h-[11.5rem] md:grid-cols-[auto_1fr]'>
                            <div>
                                <h3 className='font-display text-2xl font-semibold lg:text-3xl'>{title}</h3>
                                {link ? (
                                    <a href={link} target='_blank' rel='noopener noreferrer'
                                    className='mt-3 inline-flex items-center gap-2 py-1 text-[#55e6a5] underline underline-offset-8 transition-colors hover:text-yellow-400'>
                                        {linkLabel ?? `Open ${title}`}
                                        <ArrowUpRightIcon className='h-4 w-4' />
                                        <span className='sr-only'>(opens in a new tab)</span>
                                    </a>
                                ) : (
                                    <p className='mt-3 py-1 text-slate-400'>{note}</p>
                                )}
                            </div>
                            <div className='max-w-[56ch] text-slate-300 md:justify-self-end'>
                                <p className='leading-relaxed'>{description}</p>
                                <p className='mt-3 text-sm text-slate-400'>{tech}<br />{status}</p>
                            </div>
                        </div>
                    </article>
                ))}

                <div data-panel className='group-data-[horizontal=true]:w-[40vw]'>
                    <p className='font-display text-3xl font-bold leading-tight lg:text-[3.2vw]'>There&apos;s more on GitHub</p>
                    <a href='https://github.com/Alien2002' target='_blank' rel='noopener noreferrer'
                    className='mt-8 inline-flex items-center gap-2 bg-[#55e6a5] px-7 py-4 font-semibold text-[#05070a] transition-colors hover:bg-yellow-400'>
                        See my code
                        <ArrowUpRightIcon className='h-4 w-4' />
                        <span className='sr-only'>(opens in a new tab)</span>
                    </a>
                </div>
            </div>
            <div data-progress aria-hidden='true'
            className='absolute inset-x-0 bottom-0 hidden h-1 origin-left bg-[#55e6a5] group-data-[horizontal=true]:block' />
        </section>
    </div>
  )
}

export default Projects
