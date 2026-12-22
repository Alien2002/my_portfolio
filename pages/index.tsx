import React, { useCallback, useState } from 'react'
import Head from 'next/head'
import Nav from '@/components/Nav'
import MobileNav from '@/components/MobileNav';
import Alien from '@/components/Alien';
import About from '@/components/About';
import Skills from '@/components/Skills';
import Projects from '@/components/Projects';
import Contact from '@/components/Contact';

const HomePage = () => {
  const [nav, setNav] = useState(false);
  const openNav = () => setNav(true);
  const closeNav = useCallback(() => setNav(false), []);

  return (
    <div className='overflow-x-hidden'>
      <Head>
        <title>Kelvin | Software Developer in Dar es Salaam</title>
        <meta name='description' content='Portfolio of Kelvin, a software developer in Dar es Salaam, Tanzania, who builds desktop and web apps and designs graphics and video adverts.' />
        <meta property='og:title' content='Kelvin | Software Developer in Dar es Salaam' />
        <meta property='og:description' content='Projects, skills and contact details for Kelvin, a software developer in Tanzania.' />
        <meta property='og:type' content='website' />
      </Head>
      <div>
        <MobileNav nav={nav} closeNav={closeNav}/>
        <Nav nav={nav} openNav={openNav}/>

        <Alien />
        <div className='relative z-[30]'>
          <About />
          <Skills />
          <Projects />
          <Contact />
        </div>
      </div>
    </div>
  )
}

export default HomePage