/**
 * Images and videos used by the redesigned pages. They are served from this project's own
 * public/images/<page>/ and public/videos/<page>/ folders. Download them once with
 * `node scripts/fetch-framer-images.mjs`.
 */
const FILES = {
  navLogo: 'tKcdRYS00Vo8G5PfdDX6mDMXR58.svg',
  wordmark: 'fGFkNPC4FggS8kvpxhxf48cBjQA.png',
  heroPoster: '0w3RvttzATcRDIm5iFEHmUAy8E.jpg',
  heroBackdrop: 'w3ReUdwU3wSUM68yEmArqazuQI.png',
  glance: 'j7KDjYpCuLSn0f03cvCDtREy4Y4.jpg',
  logoInfolks: '7lyoxtbqLOYPORl6zI0ZI6PLK8.png',
  logoDataways: 'E3hAKWLnbiafiYmMrCIzvz6iA3U.png',
  logoMedrays: 'ZzNmOkp8ib32Wolvyjdcr1HHPbU.png',
  logoWebfolks: 'S6yrBXphGg5BI3OkddXBWybE4NU.png',
  mission: 'ZIh7zBkMwIPmOZCRah9cwDUsSrQ.png',
  vision: 'T7Azyx6g6uP2XI8EVSJfwJwd2AY.png',
  mujeeb: 'QvYiZoU8IyiNUCp0P6paXYvjKbE.png',
  riswana: 'e9xwBKhPLh2x1cdNzS2WnwYNjsU.png',
  muneer: 'fz93qN52IOJCgkvsHmbMFNsu0.png',
  navas: 'QifaV2f3kzlKFi5B4sfOIKP8KfA.png',
  restInfolks: 'kGPgYXMaFRxTirt0v39CMXbJcew.svg',
  restMedrays: 'xeuFCdGYc1i8FXAMTZADEztIBI.svg',
  restWebfolks: 'zcITtG6ts1VlRTYr5TWrvViZ4.svg',
  restDataways: '0Cm8UPP81SmgXAR8woejBUffd2M.svg',
  tileInfolks: 'kGPgYXMaFRxTirt0v39CMXbJcew.svg',
  tileMedrays: '2T6WR6mwGyANaguLRFGknNkMR0.svg',
  tileWebfolks: 'KzDDfFDplCrGOYmf3u5tDpZ8yw.svg',
  tileDataways: 'KuIg5gbfwek9eoPf4KAwgnsqsI.svg',
  aboutHero: 'c7nZiC8ygJxjLCdjW1mDOS2jg.png',
  reception: 'x0lG908tMK8KA215KNy2PIh7UQ.png',
  contactTeam: 'Y2cjImU00lbW9cSpWCBkCmIUIg.webp',
  compareBefore: 'PfpUkx73mLVau8pQx2hPgKjI.jpeg',
  compareAfter: 'zkcZGazqFUJeSzUYUPeyigKDXv0.png',
  journey2016: 'BO9A7VTn3NakJTwFrKZ7bTYuv0.jpg',
  journey2017: 'SNxOIoCxTWg0Gd6sdGEooseb6sY.png',
  journey2018: 'By5KOJOcgbHzosDkw4PCqtLuY0.png',
  journey2019: 'SiFpIGwkM7AfdPbSym5M5T3zuuA.png',
  journey2021: 'zkBaLFqhA6ltTv6aYNdXFQWX8M.jpeg',
  journey2022: '4wUDgUBDFKdaBUgmM6bAFjlrYQ.png',
  journey2023: 'zuvkpxUVebcz4DuYqUVedb6p3E.jpeg',
  journey2024: 'EBxF1aonOmOJwt8Zq2NJDz6dfU.jpeg',
  journey2025: 'qxDkIVv5Mg2jGCOOs0K5cCz0wA4.jpeg',
  journey2026: 'ubmF4X2T8zA3NrKbbRcuLIe65Q4.png',
  matters: 'GrdUy5UVuzFuY0dJsFbwilARdQ.webp',
  community: 'hcjGAfTBqtEmPlIERNSB73OErg.png',
  inclusive: '4JbA5oZVFhI4AgCokXO96lAKk.jpg',
  engagement: '5VoSTQ0mqiiMAMvNWlQQ5u8lerk.jpeg',
  welfare: 'm1079aUFFEN57Rqby9D4KX26E0.jpg',
  streaks: '6VYy7SY14E87tM6QaQ7POAOU.jpg',
  cultureHero: '69UT9yY50A4QiyX69ymFIuvHpA.png',
  teamSteps: '4lQSycl8isJqkni8nlO23o8oQM.png',
  ignite: 'B70e2NHsWTOZhRXC5wp0Fg4mElY.jpg',
  sports: 'cOb4ynCHOqgu4KDnDb5ldjwW8s0.jpg',
  infiesta: 'GmvLsoY0hcMHBfa3zuLrgIZdMUM.jpg',
  heartDay: 'ibYWnj6tTGdQSbfMe0mGmYt1KI.jpg',
  employeeDay: 'GzF5vNERTsHiQEOO44WfUFzslI.jpg',
  careerHero: 'DqgHFWxCPGvXnK8Wp2xvsMyn2s.png',
  workplace: 'eVeL5FJQmHuhW0DEG6W7fDE.png',
  interview: '9q0qGLPI2RWoyLBN0A4r00YV7Y.png',
  interviewIntro: 'OkiBRUUirbGS9BEk2D6GzhAVSW4.png',
}

/** Folder (under public/images/) each image is stored in: one per page, `shared` for images used on several pages. */
const FOLDERS = {
  // shared
  navLogo: 'shared',
  wordmark: 'shared',
  logoInfolks: 'shared',
  logoDataways: 'shared',
  logoMedrays: 'shared',
  logoWebfolks: 'shared',
  restInfolks: 'shared',
  restMedrays: 'shared',
  restWebfolks: 'shared',
  restDataways: 'shared',
  tileInfolks: 'shared',
  tileMedrays: 'shared',
  tileWebfolks: 'shared',
  tileDataways: 'shared',
  reception: 'shared',
  community: 'shared',
  inclusive: 'shared',
  welfare: 'shared',
  streaks: 'shared',
  // home
  heroPoster: 'home',
  heroBackdrop: 'home',
  glance: 'home',
  mission: 'home',
  vision: 'home',
  mujeeb: 'home',
  riswana: 'home',
  muneer: 'home',
  navas: 'home',
  // about
  aboutHero: 'about',
  compareBefore: 'about',
  compareAfter: 'about',
  journey2016: 'about',
  journey2017: 'about',
  journey2018: 'about',
  journey2019: 'about',
  journey2021: 'about',
  journey2022: 'about',
  journey2023: 'about',
  journey2024: 'about',
  journey2025: 'about',
  journey2026: 'about',
  matters: 'about',
  engagement: 'about',
  // culture
  cultureHero: 'culture',
  teamSteps: 'culture',
  ignite: 'culture',
  sports: 'culture',
  infiesta: 'culture',
  heartDay: 'culture',
  employeeDay: 'culture',
  // career
  careerHero: 'career',
  workplace: 'career',
  interview: 'career',
  interviewIntro: 'career',
  // contact
  contactTeam: 'contact',
}

export const FRAMER_FOLDERS = FOLDERS

const BASE = '/images/'

export const FRAMER_FILES = FILES

/** URL of one of the design's images, by name. */
export function img(name) {
  const file = FILES[name]
  return file ? `${BASE}${FOLDERS[name] ?? 'shared'}/${file}` : ''
}

/** The Home hero's looping skyline video (muted, autoplay). */
export const HOME_VIDEO = '/videos/home/hero.mp4'

/** The About hero's looping background video (muted, autoplay). */
export const ABOUT_VIDEO = '/videos/about/hero.mp4'

/** The Career page hero's looping "typing on a laptop" video (muted, autoplay). */
export const CAREER_VIDEO = '/videos/career/hero.mp4'
