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
- `src/components/{marketplace,hero,immersive,ui}/` — Ask system (`store`, `AskBar`, `AskPalette`), `AisleHeadline`, 3D state/fallback/world tint/proximity wordmark, small UI primitives (`LoopBand`, `RollText`, `RotatingBadge`, `Glyphs`).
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
- Global list reset uses `:where()` (zero specificity) so component classes can set list padding.
- **Vite's bundled CSS order does not follow source import order** — component stylesheets (e.g. `nav.css`) can land *before* `base.css` in the final bundle regardless of import position. A single-class override of a shared primitive (`.btn`'s `display`, etc.) can silently lose the cascade tie depending on build output, not source order. Give the override a compound selector (e.g. `.nav__actions .nav__whatsapp`) so it wins on specificity instead of depending on bundler order. Confirmed by `node -e` byte-offset check against the built `dist/assets/app-*.css`, not assumption.

## v4 proof + media (2026-11-19)
- **Media pipeline**: originals go in `media-src/{clients,campaigns,founders,offerings,work}/` (named by id), `npm run media` (sharp, `scripts/optimize-media.mjs`) writes sized WebP/AVIF into `public/media/**`. Never hotlink. Client avatars came from blizad.in.
- **Content**: `clients.ts` (sector/work/result are `Claim`s — rendered only when confirmed), `campaigns.ts` (each campaign has `confirmed`; unconfirmed → "Sample ad" tag; unconfirmed metric → the ad headline, never a number). Offerings take optional `image` (16:10) via `OfferingCover`; founders use `DuotoneImage` when `portrait` is set.
- **Marquee hover**: never change `animation-duration` on `:hover` (progress rescales → the track teleports). Slow down with `useMarqueeHover` (playbackRate). Offer words fill via `background-clip: text`, paint only.
- **Aisle fan** (`AisleFan.tsx`): one fan per headline, placed by measurement — right (full size) → below → right shrunk to ≥78% → above. Hovering also sets `story.hoverAisle`, which tints and steps back the 3D bolt.
- **Reveals**: `data-reveal="image"` (mask + settle) and `data-parallax` (±6%) live in `useSceneReveals`; a scene must call it for them to run.
- No CSS reset means anchors keep their underline: add `no-underline` on link-styled cards/chips.

- **Website Builder tool (`/website-builder`)**: the page posts the visitor's description to the guest API (`VITE_BUILDER_API_URL`, `VITE_TURNSTILE_SITE_KEY`, see `.env.example`; public values only) and shows the result in an iframe from the renderer's preview origin (which must list this site in its `APP_ORIGIN`). Without both env vars the pre-rendered page shows a "switching on soon" state. **The description text must never reach `track()`** (only `builder_*` events with an error code). Copy lives in `src/content/websiteBuilder.ts`. No screenshots or recordings of generated sites anywhere in the product: the result is always the live iframe. The backend is the sibling `website-builder` repo (`api/` guest endpoints, `renderer/` previews and stock images).
  - **"Try another look"** (result view): `POST /v1/guest/generations/{job_id}/restyle` with its own Turnstile widget (tokens are single-use), then polls the new job like any other. Same words, new design, no AI call; its own 10/day limit (`restyle_limit`), never the build quota. A failed restyle keeps the current preview and shows the error inline; it never drops back to the form. Events: `builder_restyle`, `builder_restyle_success`, `builder_restyle_fail` (error code only).

## Before launch
Replace placeholders in `src/content/site.ts` (email, WhatsApp, phone, domain), founder portraits in `founders.ts`, verify proof figures in `proof.ts` and legal entity details, swap the redrawn bolt for the official vector (and regenerate `public/og.png`), then run `node scripts/check-claims.mjs --strict`.
