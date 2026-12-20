import { useEffect } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { DirectorsSection, EntitiesGrid, GlanceSection, HomeHero, LeadershipSection, MissionVision, PillarsSection } from '../features/framer/home/HomeSections'

/** The group's home page, as designed in Framer: hero, the group at a glance, mission and vision, pillars, leadership, directors and entities. */
export function CompanyHomePage() {
  const [params] = useSearchParams()

  useEffect(() => {
    document.title = 'Infolks Group | A company with a heart'
  }, [])

  // Google sign-in returns here with an error code; the careers page is where it is shown.
  if (params.has('auth_error')) return <Navigate to={`/career?${params.toString()}`} replace />

  return (
    <>
      <HomeHero />
      <GlanceSection />
      <MissionVision />
      <PillarsSection />
      <LeadershipSection />
      <DirectorsSection />
      <EntitiesGrid />
    </>
  )
}
