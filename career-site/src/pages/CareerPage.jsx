import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useToast } from '@shared/ui/Toast'
import { CareerHero, FxFaq, InterviewProcedure, OpportunitiesHeading, StoryForm, WorkplaceTrack } from '../features/framer/career/CareerSections'
import { EntitiesGrid } from '../features/framer/home/HomeSections'
import { contentQuery } from '../features/landing/api'

const authErrors = {
  google_not_configured: 'Google sign-in is not configured yet. Add the Google client id and secret to the API.',
  google_failed: 'Google sign-in did not complete. Please try again.',
  google_session_lost: 'Google sign-in could not be confirmed because this browser did not keep the sign-in cookie. Allow cookies for this site and try again.',
  google_redirect_invalid: 'Google sign-in is set up with a return address Google does not accept. HR can see how to fix it in the portal under Settings → System health.',
}

/**
 * The careers page (/career), following the Infolks Group career page document:
 * 1 hero, 2 our story (the four companies), 3 a workplace built around people, 4 our interview procedure,
 * 5 quick apply, 6 FAQs. The navigation bar (part of 1) and the footer (7) come from PublicLayout.
 */
export function CareerPage() {
  const [params] = useSearchParams()
  const toast = useToast()
  const content = useQuery(contentQuery)
  const message = authErrors[params.get('auth_error')] ?? null

  useEffect(() => {
    if (message) toast.push({ tone: 'warning', message })
  }, [message, toast])

  useEffect(() => {
    document.title = 'Careers at Infolks Group | Infolks, Webfolks, Dataways, Medrays'
  }, [])

  // The page is designed to work without the API; only the FAQ list and the quick-apply thank-you text come from it.
  const data = content.data ?? {}

  return (
    <>
      <CareerHero />
      <OpportunitiesHeading />
      <EntitiesGrid title={false} wide />
      <WorkplaceTrack />
      <InterviewProcedure />
      <StoryForm confirmation={data.quick_apply_confirmation} />
      <FxFaq faqs={data.faqs} />
    </>
  )
}
