# Blizad site — working notes

Growth-marketplace site for Blizad (Raipur; Marketing, Tech, Tools): Sourav Yadav (Krantiveer), Founder & CEO, and Vidit Vaibhav, Co-founder & CTO.
**Read `DESIGN.md` before touching any UI** — it is the design contract (palette, type, motion, word budget, refusals).

## Commands
- `npm run dev` — dev server with SSR (vite-react-ssg)
- `npm run build` — `tsc` + pre-render every route to `dist/**/index.html` + `sitemap.xml` + claims report
- `npm run preview` — serve `dist` on :4173
- `npm run qa` — measured gates (needs preview running): words per scene, overflow, clipped text, fonts, nav opacity, CTA visibility, frame time, pin leaks, console errors at 1440/1024/390. `npm run qa -- --reduced` for reduced motion. Screenshots in `qa-output/`.
- `npm run scan` — avoid-ai-design scanner (must stay at 0 findings; deliberate choices use `avoid-ai-design-ignore: <ID>` on or above the line)
- `npm run capture:builds` — re-capture the three build screenshots into `public/builds/` (one-off, commit the results)

## Structure (one reason to change per folder)
- `src/content/` — **all copy and facts**. Pages render data; never hard-code claims in components.
  - Anything not verified carries `confirmed: false` → renders a visible Placeholder tag and is listed by `scripts/check-claims.mjs` on every build (`--strict` fails the build; use before launch).
  - `credentials.ts`: add new credentials here. Client work must keep the "as a client" wording; names only, never third-party logos.
- `src/motion/` — `MotionProvider` owns the single Lenis instance and the GSAP ticker. Everything else creates triggers inside `useGSAP` scopes. Media queries live in `MQ`.
- `src/components/` — shared chrome (Nav, Footer, Atmosphere, Seo, LeadForm, Faq, BoltMark…).
- `src/components/{marketplace,hero,immersive,ui}/` — Ask system (`store`, `AskBar`, `AskPalette`), `AisleLinks` + `AisleFan` (hero), 3D state/fallback/world tint/proximity wordmark, small UI primitives (`LoopBand`, `RollText`, `Glyphs`).
- `src/content/offerings.ts` — the marketplace data model (aisles, goals, offerings, `matchOfferings`); status/price/eta are `Claim`s.
- `src/scenes/home/` — one file per home scene; `market.css` (v10 scenes), `hero.css`, legacy `home.css` (Builds/Close leftovers; contains dead rules from deleted v9 scenes, prune when convenient). `src/pages/` — route shells.

## Contracts and gotchas
- **Tailwind v4 has no preflight here** (`src/styles/tailwind.css`; `base.css` is wrapped in `@layer base`). Unlayered component CSS beats utilities; do not re-add preflight. TypeScript 7 has no `baseUrl`: the `@` alias is `paths` with `./src/*`.
- **framer-motion vs GSAP**: GSAP/Lenis own pins and ScrollTrigger; framer owns component layout/presence and `useScroll`. Never animate one element with both. The 3D layer is `src/three/ImmersiveCanvas.tsx`, loaded only via the effect-gated dynamic import in `Scene3DBoundary.tsx` (never `React.lazy`).
- **Never test a hash-only navigation after a rebuild** — the tab keeps the old bundle and shows phantom hydration errors (#418/#425). Hard-load another URL first.
- **SSG paths have no leading slash** during pre-render (`contact`, not `/contact`). Anything that renders differently per path must normalise it (see `Nav.tsx`), or React hydration fails (#418) and the server HTML is thrown away.
- **Never touch `window`/`document` during render** — only in effects/`useGSAP`. Pages are pre-rendered in Node.
- **Hosting must serve `/x` from `/x/index.html`** (Netlify, Vercel, Cloudflare Pages do by default). Plain SPA fallback serves the home page for every URL, which breaks SEO and hydration. `vite.config.ts` mirrors the correct behaviour for local preview only.
- Query-string prefill on `/contact` (`?type=audit&website=&service=`) is read in an effect after hydration; `service` is only accepted if it matches a known service name.
- Lead handoff has **no backend**: validate → prefilled `wa.me` / `mailto` / copy. Nothing is stored. `track()` never receives personal data.
- Content is visible in the static HTML; motion only hides/animates on the client when the visitor accepts motion. Keep it that way (no-JS and reduced-motion readers get everything).
- Performance traps found by measurement: `filter: blur()` on the moving light layers and `mix-blend-mode` on the grain each cut scrolling to 20–30 fps. Keep atmosphere layers transform/opacity only, no blend modes.
- SplitText line masks get class `split-line-mask`; `base.css` extends the clip box so descenders aren't cut.
- **Never SplitText an element React re-renders** (it rebuilds the DOM; handlers and updates then hit detached nodes). `data-reveal="lines"` on a `<ul>/<ol>` uses a split-free path instead: items grouped by rendered line, masked by `[data-revealing] > li { overflow: clip }` only while the reveal runs.
- Global list reset uses `:where()` (zero specificity) so component classes can set list padding.
- **Vite's bundled CSS order does not follow source import order** — component stylesheets (e.g. `nav.css`) can land *before* `base.css` in the final bundle regardless of import position. A single-class override of a shared primitive (`.btn`'s `display`, etc.) can silently lose the cascade tie depending on build output, not source order. Give the override a compound selector (e.g. `.nav__actions .nav__whatsapp`) so it wins on specificity instead of depending on bundler order. Confirmed by `node -e` byte-offset check against the built `dist/assets/app-*.css`, not assumption.

## v4 proof + media (2026-11-19)
- **Media pipeline**: originals go in `media-src/{clients,campaigns,founders,offerings,work}/` (named by id), `npm run media` (sharp, `scripts/optimize-media.mjs`) writes sized WebP/AVIF into `public/media/**`. Never hotlink. Client avatars came from blizad.in.
- **Content**: `clients.ts` (sector/work/result are `Claim`s — rendered only when confirmed), `campaigns.ts` (each campaign has `confirmed`; unconfirmed → "Sample ad" tag; unconfirmed metric → the ad headline, never a number). Offerings take optional `image` (16:10) via `OfferingCover`; founders use `DuotoneImage` when `portrait` is set.
- **Marquees were removed in phase 3** (`LoopBand`, `useMarqueeHover`, the offering band and the client chip band are gone). If one returns: pause it off-screen, slow it with `playbackRate` (never change `animation-duration` on `:hover`), `aria-hidden` the strip and give AT a visually-hidden `<ul>`.
- **Aisle fan** (`AisleFan.tsx`): one fan per headline, placed by measurement and always on the right — right (full size) → right shrunk to ≥72% → below the word, right-aligned to the viewport edge, shrunk ≥60%. Never above the word (it slid behind the nav). A fan taller than the word aligns to the word's top, so it never covers the trust line. The fan cards use the same offering covers as the shelf.
- **`cn()` is plain clsx** (no tailwind-merge): a width/margin class passed to a component that already sets `w-full` ties, it does not override. Bleed with a wrapper's negative margins instead (see the shelf cards' cover). Hovering also sets `story.hoverAisle`, which tints and steps back the 3D bolt.
- **Reveals**: `data-reveal="image"` (mask + settle) and `data-parallax` (±6%) live in `useSceneReveals`; a scene must call it for them to run.
- No CSS reset means anchors keep their underline: add `no-underline` on link-styled cards/chips.

## v5 clients / proof / process video (2026-11-23)
- **Video pipeline**: Pexels originals in `media-src/video/` (git-ignored, never shipped), `npm run media:video` (`scripts/optimize-video.mjs`, ffmpeg from PATH or WinGet Gyan.FFmpeg) writes `public/media/video/`: step clips `{pick,plan,build,compound}.{mp4,webm,webp}` + `-duo.webp`, and the 3×2 `wall.{mp4,webm}` + `wall-poster*.webp`. The duotone is **baked into pixels** (lutrgb; currently the old indigo #07070A → #7B93FF, re-encode with the v11 navy → cyan endpoints); never tint video with a CSS filter. `--sheets` writes contact sheets for picking windows and spotting third-party marks (blur/crop boxes live in the script's `WALL` config).
- **Stills-only rule**: `useStillsOnly()` (`src/motion/useStillsOnly.ts`) is true on the server, under reduced motion and below 760px. When true, no `<video>` element is rendered at all (posters only). Videos are `preload="none"` and only get `play()` from an IntersectionObserver.
- **Section backdrops**: `<BackdropVideo media trigger className>` (`src/components/ui/BackdropVideo.tsx`) is the full-bleed looping background (roll call uses `crowd`, Ask Blizad uses `network`, the marketplace shelf uses `aisle`, all from the script's `BACKDROPS`; the shelf's media and scrim are one screen tall, in px, because the section grows with the card grid). Rebuild one clip without re-encoding the rest: `node scripts/optimize-video.mjs --only=network` (step names, backdrop names or `wall`). Pair it with a static scrim div; keep the scrim light enough that the footage reads (the first wall pass was flat black). The browser pane's screenshots don't capture playing video: check pixels via canvas, or swap in the poster.
- **Roster reveal card**: the cursor-following 4:5 card is `useRevealCard` + `<RevealCard>` (`src/components/proof/RevealCard.tsx`); reuse it for any other hover-reveal list.
- **Campaigns desk** (`Campaigns.tsx`, `AdFrames.tsx`, `.desk`/`.device` in `proof.css`): no pin any more (Builds is the only ScrollTrigger pin). One stage of devices placed in % on desktop ≥1024 (laptop = search ad, tablet = landing page of the feed ad, phones = feed + story); framer drives pointer + scroll depth on each `figure` (transform only), CSS owns the tilt on `.desk__tilt`. Device UI is sized in `cqw` (each `.device__screen` is a size container), so it scales with the device. Text outside the devices is only the title and one "Sample ads" tag while any campaign is unconfirmed. Below 1024 it is a static grid. Playwright element screenshots taller than the window catch the hidden labels mid-transition; real browsers show them at 0.

- **Website Builder tool (`/website-builder`)**: the page posts the visitor's description to the guest API (`VITE_BUILDER_API_URL`, `VITE_TURNSTILE_SITE_KEY`, see `.env.example`; public values only) and shows the result in an iframe from the renderer's preview origin (which must list this site in its `APP_ORIGIN`). Without both env vars the pre-rendered page shows a "switching on soon" state. **The description text must never reach `track()`** (only `builder_*` events with an error code). Copy lives in `src/content/websiteBuilder.ts`. No screenshots or recordings of generated sites anywhere in the product: the result is always the live iframe. The backend is the sibling `website-builder` repo (`api/` guest endpoints, `renderer/` previews and stock images).
  - **"Try another look"** (result view): `POST /v1/guest/generations/{job_id}/restyle` with its own Turnstile widget (tokens are single-use), then polls the new job like any other. Same words, new design, no AI call; its own 10/day limit (`restyle_limit`), never the build quota. A failed restyle keeps the current preview and shows the error inline; it never drops back to the form. Events: `builder_restyle`, `builder_restyle_success`, `builder_restyle_fail` (error code only).

## Before launch
Replace placeholders in `src/content/site.ts` (email, WhatsApp, phone, domain), founder portraits in `founders.ts`, verify proof figures in `proof.ts` and legal entity details, swap the redrawn bolt for the official vector (and regenerate `public/og.png`), then run `node scripts/check-claims.mjs --strict`.

## Audit pass, phase 1 (2026-12-09)
- **Placeholder tags are dev-only** (`PlaceholderTag` returns null in production unless `visitorFacing`, used for "Sample ads"). Because nothing warns visitors any more, `scripts/check-claims.mjs` scans `dist/` for `0000000000`, `00000 00000` and `blizad.in/` and lists them; `--strict` fails the build.
- **Domain**: default `SITE_URL` is `https://www.blizad.com`; `vercel.json` 301s `blizad.com`, `blizad.in`, `www.blizad.in` to it. The mailto address is still `hello@blizad.in` until the owners pick the business email domain.
- **404**: `scripts/sitemap.mjs` copies `dist/404/index.html` to `dist/404.html` (hosts only serve a custom 404 from the root file).
- **Preloader is gone.** Do not reintroduce `data-seen`/`sessionStorage` gating; Hero and `useSceneReveals` start immediately.
- **`ssgOptions.script` must stay `'defer'`**: with `'async'` the module can run before vite-react-ssg's inline `__VITE_REACT_SSG_HASH__` script and every non-home route fails hydration (#418).
- `vite preview` default port 4173 may already be taken by another project; use `--port 4181 --strictPort` and check the page really is BlizAd.

## Audit pass, phase 2 (2026-12-09)
- **Tokens**: palette/type per DESIGN.md v11. `--spark` no longer exists (use `--cyan`, Tailwind `text-cyan`/`bg-cyan`). Do not hard-code hexes; the 3D layer's colours live in `ImmersiveCanvas.tsx` (`COL`, shader uniforms, lights) and must follow the tokens by hand.
- **Fonts** are self-hosted in `public/fonts` and declared in `src/styles/fonts.css` (no package, no Fontshare). Change a face there and in the two preloads in `index.html`.
- **Touch targets and form fonts** live in `src/styles/a11y.css` (unlayered so it beats Tailwind utilities).
- **Logo/icons**: `public/favicon.svg` is the single source; `npm run icons` regenerates favicon.ico, apple-touch-icon and the 192/512 PNGs. `og.png` is still the old card (redo in phase 3).
- `scripts/qa-scroll.mjs` takes `QA_URL`; the 1440 median-frame and long-task gates fail in headless software GL on the untouched original too.

## Home update v12 (2026-12-09)
- **Home order now (10)**: Hero / ProofNumbers (+ client roll call) / Manifesto (one-line problem) / Builds (the only pin) / Campaigns / MarketplaceShelf / ToolsSpotlight / HowItWorks / Founders (+ `Testimonials`, renders nothing until a testimonial is `confirmed`) / FAQ; the footer is the closing CTA. `SplitScene`, `ClientsRoster` and `BuildStage` are deleted; `StackScene` renders on `/tools` (`AislePage`).
- **Hero copy** is `site.hero` (H1, sub, ask label); `site.problem` is the manifesto line (`*...*` = the one cyan phrase); `site.closingLine` sits above the footer buttons; `TRUST_LINE` (clients.ts) builds the trust sentence from the roster.
- **Hero fan** (`AisleFan`) is pure CSS placement (`.hero2__fan`, right column, from 1180px) and takes `aisle | null`: null shows the three builds, an aisle shows its offerings. `AisleLinks` owns `story.hoverAisle`.
- **3D**: `Stage` is `'hero' | 'manifesto'`; `Shards` is one glass bolt tinted by `story.hoverAisle`.
- **Text-link targets**: use `.text-cta` (a11y.css) for standalone text links; `--bolt-text` for small Bolt Blue text.
- Campaigns title depends on `CAMPAIGNS.some(c => !c.confirmed)`. No numbered eyebrows on home scenes.

## Audit pass, phase 3 (2026-12-09) — the home order, split-scene and rotating-badge notes below are superseded by v12 above
- **Home order now**: Hero (+ TrustStack) / split scene (170vh, CSS sticky) / proof numbers / campaigns / marketplace shelf / stack builder / tools / manifesto / builds (the only pin) / client roster / how / founders / FAQ. No `Close` section and no `PageCta`: **the footer is the one closing CTA** (tagline, WhatsApp, Start a project).
- **3D**: only `Hero`, `SplitScene`, `Manifesto` carry `data-3d`; the footer no longer does, so inner pages never load the ~236KB canvas chunk. `Scene3DBoundary` loads it once a `[data-3d]` element exists and the browser is idle. Poses in `ImmersiveCanvas.tsx` keep the bolt beside text (hero/manifesto x about 2.5/2.2), stacked above the headline under 1100px, and the split bolt starts below its title and rises with `SPLIT_RISE`. Do not move it back across letterforms.
- **Spacing**: one section gap `--section` / `--section-y` = clamp(64px, 8vw, 96px); footer top padding is the same token.
- **Ambient loops**: only the two Atmosphere drifts run continuously; the rotating badge turns on hover/focus.
- **Assets**: `npm run og` rebuilds `public/og.png` (Hubot Sans/Mona Sans inlined, ~49KB); `npm run icons` rebuilds the favicon set. JSON-LD `telephone`/`contactPoint`/`sameAs` appear only when `phoneDisplay` / `site.social` are confirmed.
- Dead CSS from the removed scenes (`close2`, `page-cta`, offer band, marquee) was deleted; legacy `home.css` v9 leftovers are still there.

## Thundersnow update v13 (2026-12-09) — see DESIGN.md v13; supersedes the Sora/Inter, echo-ring and Sparkles notes above
- **Type**: Hubot Sans (display, `--display-stretch: 80%` on h1/h2 and the `.t-*` classes only) + Mona Sans (body), self-hosted wdth+wght files in `public/fonts`. The `.font-display` utility and h3/h4 stay normal width on purpose (small labels clog condensed). Fallback metrics in `fonts.css` were measured with fontkit against Arial. The hero sub-line uses `font-sans` (Tailwind's `--font-sans` is the body face; there is no `font-body` utility).
- **Weather modules** (`src/components/immersive/`): `weather.ts` is shared mutable state (wind, gust, flash, charge, stormLevel/Target); `strike.ts` is the ONLY place that decides whether a strike may fire; `lightning.ts` is pure bolt geometry; `LightningLayer.tsx` draws the SVG bolt (imperative, no React state; mounted INSIDE `Atmosphere`, behind content/nav/icons: never move it above `#main` again; bolts are faint and land at random sky positions, `skyTarget()` in `strike.ts`). **Two caps, never loosen them:** the bolt line is `MIN_BOLT_GAP_MS` (1.2s) x `MAX_BOLT_PULSES` (3); the wide flash/shader/snow burst is `MIN_FLASH_GAP_MS` (8s) at `FLASH_PEAK` (.16). Never add a second path that flashes the page. Gate (no npm script): `QA_URL=... node scripts/qa-strikes.mjs [seconds]` counts bolts and flashes separately and checks gaps, logo click (bolt without a second flash, still navigates), typing in Ask and reduced motion.
- **Strike targets**: add `data-strike` to any link that should call a bolt down (hover/focus also charges the 3D bolt, and the bolt lands on the element, or on its `<svg>` if it has one: that is how the nav logo works). Ask strikes from `ask()` in `marketplace/store.tsx` and lands on a random sky point (ambient bolts hit the 3D bolt `--cone-x/--cone-y` only 1 in 5, in heavy storms). Strikes are never awaited and never block navigation.
- **Storm levels**: `data-storm="full|heavy|medium|light|calm"` on home sections/footer; `Atmosphere` picks the most visible one. A new home section needs one.
- **Atmosphere**: `SnowCanvas` replaced the motes; echo rings are deleted. `--cone-x/--cone-y` now live on `.atmosphere` and are written by `Shards` (`ImmersiveCanvas.tsx`) only when the bolt moves >0.5%.
- **3D**: `WindSnow` replaced drei `Sparkles`; the frost rim is a separate additive mesh (`makeFrostMaterial`), not a patched `MeshTransmissionMaterial`. The stacked hero bolt is fitted between the nav (`NAV_BOTTOM_PX`) and `.hero2__copy`'s top; if the hero's markup changes, re-check at 768-1099px.

## Type sizes: exact, tokenised (2026-12-10)
- Every `font-size` and negative `letter-spacing` in component CSS is a token from `tokens.css`: `--fs-<min>-<max>` (px, e.g. `--fs-28-56` = `clamp(1.75rem, 3.6vw, 3.5rem)`; `-b`/`-c` suffix when two clamps share min/max), `--track-snug|tight|tighter`, plus the original `--step-*`. They carry the exact pre-sweep values on purpose: a first attempt snapped sizes onto an 8-step role scale and moved 31 of 71 sizes by more than 12% (the manifesto line went 56px to 88px). Do not round sizes onto a scale; add a `--fs-*` token for a new size.
- Weights, `font-stretch` and the face (Hubot Sans + Mona Sans) are unchanged. Cabinet Grotesk/Switzer/Panchang were tried and rejected; their files are in `media-src/_retired-fonts-v2-cabinet/` (ITF licence forbids subsetting/converting them).
- Done check: `grep -rn "letter-spacing: -\|font-size: [0-9c]" src --include=*.css` returns only `base.css` (the `.btn` rules).
- Client avatars: `npm run media -- --only=clients` regenerates just those. Non-square or transparent logos go on a plate chosen by `logoOnDark` in `clients.ts` (navy when true, white when false); opaque square artwork is used as-is. Migrato's wordmark is white, so it must stay `logoOnDark: true`.
- **Client roster** (`ClientRoster.tsx`, `.rollcall*` in `proof.css`, head row `.proof2__head` in `market.css`): a ruled two-column index, one row per client (CSS-counter number, 44px avatar greyscale until hover/focus, name in `--step-title`, ↗ only when `href`). The whole row is the `<a>`. Under 900px one column, under 560px two avatar-over-name tiles. It replaced the big uppercase wall; the dim-others rule is gone. The 4:5 `RevealCard` still follows the cursor.
