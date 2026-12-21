# Careers site: copied from the Framer design

The design was read from the Framer project (read-only; nothing in Framer was changed) and rebuilt in React.
Colours, fonts, sizes, spacing and the scroll/hover animations come from the Framer nodes and code components.

Pages: Home, About, Our Culture, Career, Connect (contact), Jobs list, Job detail, nav and footer.
Jobs, job detail, quick apply, talent signup, FAQs and the contact form still use the Laravel API.

Notes
- Images and the hero video are loaded from the Framer CDN. To self-host: `node scripts/fetch-framer-images.mjs`,
  then set `VITE_FRAMER_IMG_BASE=/images/framer/`. The video URL can be overridden with `VITE_FRAMER_VIDEO`.
- Clash Grotesk loads from the Fontshare CDN (index.css). Other fonts are bundled through @fontsource (run `npm install`).
- Replace the `SOCIAL_FALLBACK` URLs in `src/features/framer/siteLinks.js` with the real profiles.
- The contact form's Framer "Subject" is free text; the API takes a fixed topic, so it sends topic `other` and puts the subject at the top of the message.
- Job cards show department, level and location (the API has no work-mode field).
- Animations use framer-motion (scroll-linked photo reveals, diagonal text reveal, moments gallery, counters, streaks).

## Update: hero video, image animations, careers without API
- Home hero video is now the skyline clip (`PYFiFkHFWeGiF7hSwqmB29HQE.mp4`, "infolks-skyline-2"). The ocean image is only the poster while it loads. Override with `VITE_FRAMER_VIDEO`.
- Logo strip: logos 192px wide, 42px gap, 82px high.
- Image/element animations ported from the design: Glance photo (grows 60%→110% with a spring) and wrapper (rises 100px), About founder photo (scale .4 spring) and story (slides from the right), belief/case card hover lifts, Contact team photo (zooms 1.18→1 over 1.6s, hover 1.05), contact cards/form/map entrances, Career background parallax.
- Headings that enter on scroll now slide in word by word (x40, spring); body copy rises word by word with a blur (`WordsRise`); buttons scale to 1.06 on hover.
- `/career` no longer shows an error screen when the API is offline; it uses the default FAQs.

## Update 3
- Entity cards: hover fades in the entity gradient (Infolks navy, Medrays blue, Webfolks red, Dataways light blue), text turns white, the button turns white, and the card lifts and grows.
- Navigation: the current page is highlighted with a blue underline that slides between links.
- Glance photo: also drifts inside its frame while scrolling.
- Footer heading and paragraph use the word-by-word effects; Career interview cards lift on hover.

- Glance photo: now scroll-linked exactly as in the design (grows 0.6→1.1 and rises 58px as it scrolls into view, spring 300/60) inside a clipping frame.

- Logo strip is a still row (no movement), as in the design.

- Favicon uses the Infolks butterfly mark; preconnect/preload for the Framer CDN and hero image; latin-only font files and vendor chunk splitting for faster loads.

## Update 4 (read from the design's components)
- Buttons: all pill buttons now follow Framer's "Button 6": the arrow chip's fill grows to flood the whole pill (spring 0.5s), the label changes colour, the arrow turns a quarter-turn (to point up), and a soft shadow appears. Variants: Primary (navy), Outline (white), Secondary (glass), Dark.
- Entity cards: hover swells a coloured oval from the lower left to fill the card (spring 0.6s), swaps to the white logo, lightens the text, grows the card 15px upward and turns the Explore pill white. Rest logos use the design's coloured SVGs.
- Mission / Vision: headings pin at 337px while the cards scroll over them.
- What Matters To Us: heading pinned at 100px; belief cards appear with the design's spring (0.5s, delays 0.06s apart); background photo at 18% opacity.
- Glance photo keeps rounded corners while it grows (frame clips with radius).
- Footer social icons are line icons in 52px frosted circles, with the real social links from the design.

## Update 5
- Navbar hides while scrolling down and returns on scroll up (or at the top of the page).
- Mission / Vision headings pin at the vertical centre of the screen; once the card has passed, the section scrolls up normally.
- Icons now match the design: Arrow Up Right (2px stroke) in buttons and the Phosphor line icons for Instagram, LinkedIn, YouTube, Facebook and X.

## Update 6
- Reverted the centred pin on the Mission / Vision headings (back to the design's 337px).
- "Pillars of Our Vision" left text now stays vertically centred while the pillar cards stack; when the cards finish, the section scrolls up.
- Pillar cards now pin at the vertical centre of the screen (was 120px from the top).
- Pillars: text column and card column share one centre line, and release together at the end of the section.
- Pillars left text pins on the exact vertical centre of the screen.
- About 'Our Journey': the pinned stage now covers the full screen height, so the section above no longer shows at the top.
