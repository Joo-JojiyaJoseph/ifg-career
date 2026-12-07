import { EntitiesSection } from '../features/landing/EntitiesSection'
import { CtaBand } from '../features/pages/CtaBand'
import { NumbersStrip } from '../features/pages/NumbersStrip'
import { HeroLink, PageHero } from '../features/pages/PageHero'
import { useContentPage } from '../features/pages/useContentPage'
import { SectionHeading } from '../features/landing/SectionHeading'
import { Stagger, StaggerItem } from '@shared/ui/Motion'
import { iconFor } from '@shared/ui/heroiconMap'

/** About us: the group's story in HR's own words, the numbers, the companies and what guides the work. */
export function AboutPage() {
  const { data, state } = useContentPage('About us · Infolks Group')
  if (state) return state

  const paragraphs = String(data.about?.intro ?? '').split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean)
  const blocks = data.about?.blocks ?? []

  return (
    <>
      <PageHero
        crumb="About us"
        eyebrow="Who we are"
        title={data.about?.title ?? 'A group built around people'}
        intro={paragraphs[0] || 'Infolks Group is a family of companies that share one belief: good work comes from people who feel they belong.'}
      >
        <HeroLink to="/our-culture">Life at Infolks</HeroLink>
        <HeroLink to="/contact-us" secondary>Contact us</HeroLink>
      </PageHero>

      {paragraphs.length > 1 ? (
        <section className="bg-white py-16 md:py-20" aria-label="Our story">
          <div className="mx-auto max-w-3xl space-y-5 px-4 text-lg leading-relaxed text-text">
            {paragraphs.slice(1).map((text) => <p key={text}>{text}</p>)}
          </div>
        </section>
      ) : null}

      <NumbersStrip numbers={data.company_numbers} />
      <EntitiesSection entities={data.entities ?? []} section={data.sections?.entities} />

      {blocks.length ? (
        <section className="bg-brand-50 py-20 md:py-24" aria-labelledby="values-title">
          <div className="mx-auto max-w-6xl px-4 2xl:max-w-7xl">
            <SectionHeading id="values-title" eyebrow="What guides us" title="How we work, and why it matters" />
            <Stagger as="ul" className="grid gap-5 md:grid-cols-3">
              {blocks.map((block) => {
                const Icon = iconFor(block.heroicon_name)
                return (
                  <StaggerItem as="li" key={block.id} className="rounded-[1.75rem] border border-white bg-white p-6 shadow-card">
                    {Icon ? <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700" aria-hidden="true"><Icon className="h-6 w-6" /></span> : null}
                    <h3 className="mt-4 font-display text-lg font-semibold text-ink">{block.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted">{block.body}</p>
                  </StaggerItem>
                )
              })}
            </Stagger>
          </div>
        </section>
      ) : null}

      <CtaBand title="Want to be part of the story?" body="Meet the teams, see how we hire and find a role that fits." />
    </>
  )
}
