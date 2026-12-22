import { XMarkIcon } from '@heroicons/react/20/solid'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import React, { useEffect, useRef } from 'react'
import { navLinks } from './navLinks'

gsap.registerPlugin(useGSAP)

interface Props {
    nav: boolean;
    closeNav: () => void;
}

const MobileNav = ({ nav, closeNav }: Props) => {
  const panel = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)

  useGSAP(() => {
    timeline.current = gsap.timeline({ paused: true })
      .fromTo(panel.current, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'expo.inOut' })
      .from('[data-menu-link]', { yPercent: 110, duration: 0.5, stagger: 0.05, ease: 'power3.out' }, 0.3)
  }, { scope: panel })

  useEffect(() => {
    const tl = timeline.current
    if (!tl) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tl.progress(nav ? 1 : 0).pause()
    } else if (nav) {
      tl.timeScale(1).play()
    } else {
      tl.timeScale(2).reverse()
    }
  }, [nav])

  useEffect(() => {
    if (!nav) return
    const opener = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButton.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeNav()
      if (event.key !== 'Tab' || !panel.current) return
      // Keep keyboard focus inside the open menu.
      const items = panel.current.querySelectorAll<HTMLElement>('a, button')
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      opener?.focus({ preventScroll: true })
    }
  }, [nav, closeNav])

  return (
    <div ref={panel} id='mobile-menu' role='dialog' aria-modal='true' aria-label='Menu'
    className={`fixed inset-0 z-[55] overflow-y-auto bg-[#0b1512] ${nav ? 'visible' : 'invisible transition-[visibility] delay-500 duration-0'}`}>
        <button ref={closeButton} type='button' onClick={closeNav} aria-label='Close menu'
        className='absolute right-[6%] top-3 -mr-2 p-2 text-white'>
            <XMarkIcon className='h-7 w-7' />
        </button>
        <nav aria-label='Mobile' className='flex min-h-full flex-col justify-center gap-4 px-[6%] py-20'>
            {navLinks.map(({ label, href }) => (
                <div key={href} className='overflow-hidden'>
                    <a data-menu-link href={href} onClick={closeNav}
                    className='block py-1 font-display text-3xl font-semibold text-white hover:text-[#55e6a5]'>
                        {label}
                    </a>
                </div>
            ))}
        </nav>
    </div>
  )
}

export default MobileNav
