import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { DrawSVGPlugin } from 'gsap/dist/DrawSVGPlugin'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import React, { useEffect, useRef, useState } from 'react'

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin)

const services = [
  {
    title: 'Desktop apps',
    text: 'Installable Windows software that keeps its data on the computer, so work carries on when the connection drops.',
  },
  {
    title: 'Websites',
    text: 'Fast sites for businesses, organisations and people, easy to read on a phone and easy to find.',
  },
  {
    title: 'Web apps',
    text: 'Online shops, messaging and other full-stack systems, with user accounts and a database behind them.',
  },
  {
    title: 'Web design',
    text: 'Layout, type, colour and motion planned around what visitors came to do. This site is an example.',
  },
  {
    title: 'Graphic design and video',
    text: 'Posters, promotional graphics and video adverts that make clear what a product does and why it helps.',
  },
]

const projects = ['MicroBank Performer', 'Church Presenter', 'E-shop', 'Messenger', 'This portfolio'] as const
type ProjectName = (typeof projects)[number]

// Ordered so that the lines between tools and projects cross as little as possible.
const tools: { name: string; usedIn: ProjectName[] }[] = [
  { name: 'Rust', usedIn: ['MicroBank Performer'] },
  { name: 'Tauri', usedIn: ['MicroBank Performer'] },
  { name: 'SQLite', usedIn: ['MicroBank Performer'] },
  { name: 'Electron', usedIn: ['Church Presenter'] },
  { name: 'Svelte', usedIn: ['Church Presenter'] },
  { name: 'TypeScript', usedIn: [...projects] },
  { name: 'React', usedIn: ['MicroBank Performer', 'E-shop', 'Messenger', 'This portfolio'] },
  { name: 'Next.js', usedIn: ['E-shop', 'Messenger', 'This portfolio'] },
  { name: 'Node.js', usedIn: ['E-shop', 'Messenger'] },
  { name: 'MongoDB', usedIn: ['E-shop', 'Messenger'] },
  { name: 'Tailwind CSS', usedIn: ['MicroBank Performer', 'This portfolio'] },
  { name: 'GSAP', usedIn: ['This portfolio'] },
]

const links = tools.flatMap((tool, toolIndex) =>
  tool.usedIn.map((project) => ({ tool: tool.name, project, toolIndex, projectIndex: projects.indexOf(project) })))

const ROW_HEIGHT = 52
const MAP_HEIGHT = tools.length * ROW_HEIGHT

const linePath = (toolIndex: number, projectIndex: number, width: number) => {
  const y1 = (toolIndex + 0.5) * ROW_HEIGHT
  const y2 = ((projectIndex + 0.5) * MAP_HEIGHT) / projects.length
  return `M0,${y1} C${width * 0.45},${y1} ${width * 0.55},${y2} ${width},${y2}`
}

const Skills = () => {
  const section = useRef<HTMLElement>(null)
  const map = useRef<HTMLDivElement>(null)
  const lines = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState<string | null>(null)

  // The lines are only shown on large screens, where this column has a width.
  useEffect(() => {
    const el = lines.current
    if (!el) return
    const observer = new ResizeObserver(() => setWidth(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useGSAP(() => {
    if (!width) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('[data-line]', { drawSVG: '0%' }, {
        drawSVG: '100%',
        ease: 'none',
        stagger: 0.12,
        scrollTrigger: { trigger: map.current, start: 'top 80%', end: 'bottom 75%', scrub: 0.5 },
      })
    })
  }, { scope: section, dependencies: [width], revertOnUpdate: true })

  const isLinked = (tool: string, project: string) =>
    active === null || active === tool || active === project
  const toolLit = (tool: (typeof tools)[number]) =>
    active === null || active === tool.name || tool.usedIn.some((project) => project === active)
  const projectLit = (project: ProjectName) =>
    active === null || active === project || !!tools.find(({ name }) => name === active)?.usedIn.includes(project)

  return (
    <section ref={section} id='skills' aria-labelledby='skills-heading' className='bg-[#05070a] py-24 font-mono text-white lg:py-40'>
        <div className='mx-auto w-[88%] max-w-[1400px]'>
            <h2 id='skills-heading' className='font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-[4.2vw]'>What I do</h2>

            <ul className='mt-12 lg:mt-16'>
                {services.map(({ title, text }) => (
                    <li key={title} className='grid gap-3 border-t border-slate-800 py-8 lg:grid-cols-2 lg:gap-24'>
                        <h3 className='font-display text-xl font-semibold lg:text-2xl'>{title}</h3>
                        <p className='max-w-[52ch] leading-relaxed text-slate-300'>{text}</p>
                    </li>
                ))}
            </ul>

            <h3 className='mt-20 font-display text-2xl font-semibold lg:mt-32 lg:text-4xl'>What I build it with</h3>
            <p className='mt-4 max-w-[52ch] leading-relaxed text-slate-300'>
                Each tool, and the projects I&apos;ve used it in. HTML, CSS and JavaScript run through all of them.
            </p>

            <div ref={map} onPointerLeave={() => setActive(null)} className='mt-12 lg:grid lg:grid-cols-[11rem_minmax(0,1fr)_19rem] lg:gap-5'>
                <ul className='grid gap-5 sm:grid-cols-2 lg:block'>
                    {tools.map((tool) => (
                        <li key={tool.name} onPointerEnter={() => setActive(tool.name)}
                        className={`transition-opacity duration-300 lg:flex lg:h-[52px] lg:items-center lg:justify-end ${toolLit(tool) ? '' : 'lg:opacity-30'}`}>
                            <span className='text-lg text-[#55e6a5] lg:text-white'>{tool.name}</span>
                            <span className='block text-sm leading-relaxed text-slate-400 lg:sr-only'>
                                <span className='sr-only'>, used in </span>{tool.usedIn.length === projects.length ? 'All five projects' : tool.usedIn.join(', ')}
                            </span>
                        </li>
                    ))}
                </ul>
                <div ref={lines} aria-hidden='true' className='hidden lg:block' style={{ height: MAP_HEIGHT }}>
                    {width > 0 && (
                        <svg width={width} height={MAP_HEIGHT} viewBox={`0 0 ${width} ${MAP_HEIGHT}`} fill='none'>
                            {links.map(({ tool, project, toolIndex, projectIndex }) => (
                                <path key={`${tool}-${project}`} data-line d={linePath(toolIndex, projectIndex, width)}
                                stroke='#55e6a5' strokeWidth={active !== null && isLinked(tool, project) ? 2.5 : 1.5}
                                className='transition-[stroke-opacity] duration-300'
                                strokeOpacity={active === null ? 0.55 : isLinked(tool, project) ? 1 : 0.08} />
                            ))}
                        </svg>
                    )}
                </div>
                {/* Screen readers and small screens get the same information from the list of tools. */}
                <div aria-hidden='true' className='hidden lg:flex lg:flex-col' style={{ height: MAP_HEIGHT }}>
                    {projects.map((project) => (
                        <div key={project} onPointerEnter={() => setActive(project)}
                        className={`flex flex-1 items-center font-display text-lg font-semibold transition-opacity duration-300 ${projectLit(project) ? '' : 'opacity-30'}`}>
                            {project}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </section>
  )
}

export default Skills
