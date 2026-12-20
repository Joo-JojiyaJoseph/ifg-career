import { useEffect } from 'react'
import { CultureHero, MomentsCarousel, NextChapter, SecondHome } from '../features/framer/culture/CultureSections'

/** Our culture, as designed in Framer. */
export function CulturePage() {
  useEffect(() => {
    document.title = 'Our culture · Infolks Group'
  }, [])
  return (
    <>
      <CultureHero />
      <SecondHome />
      <MomentsCarousel />
      <NextChapter />
    </>
  )
}
