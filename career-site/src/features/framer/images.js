/**
 * Images used by the redesigned pages. They come from the Framer design's CDN by default.
 * To self-host them run `node scripts/fetch-framer-images.mjs`, then set
 * VITE_FRAMER_IMG_BASE=/images/framer/ in .env and rebuild.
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
  mission: 'EO8HyHuaHF3v6zH3TLxpc2XKrok.png',
  vision: 'P3OJqehZbEx3OltllLNwyRD7u4.png',
  mujeeb: 'TzU1jV6oRtgfAw1EgN2vGcJwXA.png',
  riswana: 'e9xwBKhPLh2x1cdNzS2WnwYNjsU.png',
  muneer: 'Qsd7QEEevvQv5aDNluD9EFd2hsU.png',
  navas: '4074hCd7rTIngHUJ0k5brjd6T3c.png',
  restInfolks: 'yfeLIAOyWFu1FIxJh0XMIaNdcg.svg',
  restMedrays: 'xeuFCdGYc1i8FXAMTZADEztIBI.svg',
  restWebfolks: 'zcITtG6ts1VlRTYr5TWrvViZ4.svg',
  restDataways: '0Cm8UPP81SmgXAR8woejBUffd2M.svg',
  tileInfolks: 'kGPgYXMaFRxTirt0v39CMXbJcew.svg',
  tileMedrays: '2T6WR6mwGyANaguLRFGknNkMR0.svg',
  tileWebfolks: 'KzDDfFDplCrGOYmf3u5tDpZ8yw.svg',
  tileDataways: 'KuIg5gbfwek9eoPf4KAwgnsqsI.svg',
  aboutHero: 'c7nZiC8ygJxjLCdjW1mDOS2jg.png',
  reception: 'x0lG908tMK8KA215KNy2PIh7UQ.png',
  contactHero: 'x0lG908tMK8KA215KNy2PIh7UQ.png',
  journey2016: 'BO9A7VTn3NakJTwFrKZ7bTYuv0.jpg',
  journey2017: 'SNxOIoCxTWg0Gd6sdGEooseb6sY.png',
  journey2018: 'NkyrzuSw0UTQ5744GTYpd72rM.jpg',
  journey2023: '5Qm9Pq620GFJXboj0Gx2lqaKwak.jpeg',
  journey2026: 'NQd8PpdIQ1U3ziYHyuXIwhyNFC8.png',
  matters: '69UT9yY50A4QiyX69ymFIuvHpA.png',
  community: 'hcjGAfTBqtEmPlIERNSB73OErg.png',
  inclusive: '4JbA5oZVFhI4AgCokXO96lAKk.jpg',
  engagement: '9CLJa67xt7ZFnWlniGbAMgKwo.jpg',
  welfare: 'm1079aUFFEN57Rqby9D4KX26E0.jpg',
  streaks: '6VYy7SY14E87tM6QaQ7POAOU.jpg',
  cultureHero: '69UT9yY50A4QiyX69ymFIuvHpA.png',
  teamSteps: 'EutPxLd6QbCVeRyTkObTZ8QUk.png',
  ignite: 'B70e2NHsWTOZhRXC5wp0Fg4mElY.jpg',
  sports: 'cOb4ynCHOqgu4KDnDb5ldjwW8s0.jpg',
  infiesta: 'GmvLsoY0hcMHBfa3zuLrgIZdMUM.jpg',
  employeeDay: '5ENyQvA2imO7GQB6J2LaPuRKA.jpeg',
  careerHero: 'DqgHFWxCPGvXnK8Wp2xvsMyn2s.png',
  workplace: 'eVeL5FJQmHuhW0DEG6W7fDE.png',
  interview: '9q0qGLPI2RWoyLBN0A4r00YV7Y.png',
  interviewIntro: 'OkiBRUUirbGS9BEk2D6GzhAVSW4.png',
}

const BASE = import.meta.env?.VITE_FRAMER_IMG_BASE ?? 'https://framerusercontent.com/images/'

export const FRAMER_FILES = FILES

/** URL of one of the design's images, by name. */
export function img(name) {
  const file = FILES[name]
  return file ? `${BASE}${file}` : ''
}

/** The hero's looping skyline video (muted, autoplay). */
export const HERO_VIDEO = import.meta.env?.VITE_FRAMER_VIDEO ?? 'https://framerusercontent.com/assets/PYFiFkHFWeGiF7hSwqmB29HQE.mp4'

/** The Career page hero's looping "typing on a laptop" video (muted, autoplay). */
export const CAREER_VIDEO = import.meta.env?.VITE_FRAMER_CAREER_VIDEO ?? 'https://framerusercontent.com/assets/bPYsKEmaZi27Ws6CeHufIJo6OEk.mp4'
