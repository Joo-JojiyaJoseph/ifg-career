import { Navigate, useSearchParams } from 'react-router-dom'
import { BelongSection } from '../features/landing/BelongSection'
import { EntitiesSection } from '../features/landing/EntitiesSection'
import { CtaBand } from '../features/pages/CtaBand'
import { NumbersStrip } from '../features/pages/NumbersStrip'
import { HeroLink, PageHero } from '../features/pages/PageHero'
import { useContentPage } from '../features/pages/useContentPage'

/** The group's home page: who we are in a glance, the four companies, and the way into careers. */
export function CompanyHomePage() {
  const [params] = useSearchParams()
  const { data, state } = useContentPage('Infolks Group | A company with a heart')

  // Google sign-in returns here with an error code; the careers page is where it is shown.
  if (params.has('auth_error')) return <Navigate to={`/career?${params.toString()}`} replace />
  if (state) return state

  const entities = data.entities ?? []

  return (
    <>
      <PageHero
        eyebrow={data.hero?.motto || 'Infolks Group | A company with a heart'}
        title="Technology, data and care, built by people who belong together"
        intro={data.hero?.company_line || 'Infolks Group brings together companies that share one way of working: look after the people, and the work looks after itself.'}
      >
        <HeroLink to="/career">Explore careers</HeroLink>
        <HeroLink to="/about-us" secondary>About us</HeroLink>
      </PageHero>
      <NumbersStrip numbers={data.company_numbers} />
      <EntitiesSection entities={entities} section={data.sections?.entities} />
      <BelongSection about={data.about} />
      <CtaBand title="Your story could begin here" body="See how we hire, what each company does and the roles open right now." />
    </>
  )
}
