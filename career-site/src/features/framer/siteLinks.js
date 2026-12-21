/** Shared links for the navigation and footer. Edit here to change them everywhere. */
export const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about-us', label: 'About' },
  { to: '/our-culture', label: 'Our Culture' },
  { to: '/career', label: 'Career' },
]

export const ENTITY_LINKS = [
  { label: 'Infolks', to: '/jobs?entity=infolks' },
  { label: 'Webfolks', to: '/jobs?entity=webfolks' },
  { label: 'Dataways', to: '/jobs?entity=dataways' },
  { label: 'Medrays', to: '/jobs?entity=medrays' },
]

export const CONTACT = {
  address: ['Infolks Tower, Mannarkkad', 'Kerala, India', '678583'],
  email: 'hello@infolksgroup.com',
  phone: '+91 87147 36133',
  hours: 'Mon–Fri 9.00 am – 8.30 pm · Sat 10.00 am – 6.30 pm · Sun closed',
}

/** Used when the website content from the API has no social links yet. Replace with the real profile URLs. */
export const SOCIAL_FALLBACK = [
  { name: 'Instagram', url: 'https://instagram.com/infolks_group' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/company/infolks-group/' },
  { name: 'YouTube', url: 'https://www.youtube.com/channel/UC0siki2wYSW7QZ1UuSDeYsQ' },
  { name: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61575503116851' },
  { name: 'X', url: 'https://twitter.com/Infolks_Group' },
]
