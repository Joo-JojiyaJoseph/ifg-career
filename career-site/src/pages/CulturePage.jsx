<<<<<<< HEAD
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
=======
import { BelongSection } from '../features/landing/BelongSection'
import { InterviewSection } from '../features/landing/InterviewSection'
import { culturePhotos } from '../features/landing/api'
import { SectionHeading } from '../features/landing/SectionHeading'
import { CtaBand } from '../features/pages/CtaBand'
import { HeroLink, PageHero } from '../features/pages/PageHero'
import { useContentPage } from '../features/pages/useContentPage'
import { Stagger, StaggerItem } from '@shared/ui/Motion'

const tiles = ['from-brand-500 to-brand-700', 'from-teal to-emerald-500', 'from-violet to-brand-600', 'from-amber to-accent-orange', 'from-cyan to-brand-500', 'from-brand-700 to-ink']

/** Our culture: how we work and what we provide (HR's blocks), photos from our teams, and how we hire. */
export function CulturePage() {
  const { data, state } = useContentPage('Our culture · Infolks Group')
  if (state) return state

  const photos = culturePhotos(data)

  return (
    <>
      <PageHero
        crumb="Our culture"
        eyebrow="Life at Infolks Group"
        title="A workplace where people come first"
        intro="How we work together, what we provide, and the moments that make the group feel like one team."
      >
        <HeroLink to="/career">Join us</HeroLink>
        <HeroLink to="/contact-us" secondary>Ask us anything</HeroLink>
      </PageHero>

      <BelongSection about={data.about} />

      <section className="bg-white py-20 md:py-24" aria-labelledby="moments-title">
        <div className="mx-auto max-w-6xl px-4 2xl:max-w-7xl">
          <SectionHeading id="moments-title" eyebrow="Moments" title="Together, on and off the clock" />
          <Stagger as="ul" className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {(photos.length ? photos.slice(0, 6) : tiles.map((tint) => ({ id: tint, tint }))).map((item, index) => (
              <StaggerItem as="li" key={item.id ?? item.photo_url} className={`overflow-hidden rounded-3xl ${index === 0 ? 'col-span-2 row-span-2' : ''}`}>
                {item.photo_url ? (
                  <img src={item.photo_url} alt={item.alt_text || item.title || 'Our team together'} loading="lazy" className="aspect-[4/3] h-full w-full object-cover transition duration-500 hover:scale-105" />
                ) : (
                  <div className={`aspect-[4/3] h-full w-full bg-gradient-to-br ${item.tint}`} aria-hidden="true" />
                )}
              </StaggerItem>
            ))}
          </Stagger>
          {photos.length === 0 ? <p className="mt-4 text-center text-sm text-muted">Team photos appear here once they are added in Website Content.</p> : null}
        </div>
      </section>

      <InterviewSection steps={data.interview_steps} section={data.sections?.interview} />
      <CtaBand title="Come and see for yourself" body="Browse open roles or share your profile and we will reach out when something fits." />
>>>>>>> d77c78da0ced601fbba148a67f60242abfc4f7c1
    </>
  )
}
