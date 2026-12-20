import { useEffect } from 'react'
import { AboutHero, BeliefsSection, JourneySection, LocalRoots, SetsApart, StoryCta } from '../features/framer/about/AboutSections'

/** About us, as designed in Framer: the story from a team of six to four businesses, the journey year by year and what the group believes. */
export function AboutPage() {
  useEffect(() => {
    document.title = 'About us · Infolks Group'
  }, [])

  return (
    <>
      <AboutHero />
      <LocalRoots />
      <JourneySection />
      <BeliefsSection />
      <SetsApart />
      <StoryCta />
    </>
  )
}
