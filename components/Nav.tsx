import { Bars3Icon } from '@heroicons/react/24/solid'
import React from 'react'
import { navLinks } from './navLinks'

interface Props {
    nav: boolean;
    openNav: () => void;
}

const Nav = ({ nav, openNav }: Props) => {
  return (
    <header className='fixed inset-x-0 top-0 z-50 bg-[#05070a]/75 backdrop-blur-md'>
        <div className='mx-auto flex h-16 w-[88%] max-w-[1400px] items-center justify-between font-mono'>
            <a href='#home' className='font-display text-lg font-semibold text-white'>
                alien<span className='text-[#55e6a5]'>.</span>
            </a>
            <nav aria-label='Main' className='hidden gap-8 md:flex'>
                {navLinks.slice(1).map(({ label, href }) => (
                    <a key={href} href={href} className='text-sm text-slate-300 underline-offset-8 transition-colors hover:text-[#55e6a5] hover:underline'>
                        {label}
                    </a>
                ))}
            </nav>
            <button type='button' onClick={openNav} aria-label='Open menu' aria-expanded={nav} aria-controls='mobile-menu'
            className='-mr-2 p-2 text-white md:hidden'>
                <Bars3Icon className='h-7 w-7' />
            </button>
        </div>
    </header>
  )
}

export default Nav
