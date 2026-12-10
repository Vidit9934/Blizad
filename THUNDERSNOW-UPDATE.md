# BlizAd: type and "thundersnow" update plan

**Date:** 2026-12-09 · **Scope:** site-wide type, the fixed background (`Atmosphere`) and the 3D bolt layer, checked on the home page `/` (production build on :4181) · **Method:** `vidit-specialist-frontend-designer` (`treat`, plan only, nothing edited yet)
**Status:** built 2026-12-09 (owner chose Option A; echo rings removed; storm levels, preloader-replacement arrival strike, frost rim, wind-driven 3D snow and the 800px bolt fix all included). Recorded in DESIGN.md v13. Items marked **Ask first** change the owner-approved identity in `DESIGN.md` v12 and need a yes before anyone builds them. When approved, write the result back into `DESIGN.md` as **v13**.

> Read `DESIGN.md` (v12) and `CLAUDE.md` before building any of this. The performance rules there still apply: background layers stay transform/opacity only, no `filter: blur()` and no blend modes on anything that moves.

---

## 0. The brief in one paragraph

The owner doesn't like the current typeface (Sora display + Inter body). The owner also wants the name to carry the concept: **BlizAd = blizzard (a snowstorm) + the bolt**. The background is already close to that, so it needs tuning, not replacing.

The weather has a real name for this: **thundersnow**, lightning inside a snowstorm. That's the concept for the whole site:

- **The storm** is reach: ads on Meta, Google and LinkedIn, thousands of impressions, the noise a founder lives in.
- **The strike** is the result: one bolt, one customer, one action.
- "Turn ad spend into customers" is the storm turning into a strike. The headline already says it, so the visuals should show it.

The page never explains the name in words. A section that explains the brand name is a known landing-page tell. The weather tells the story and the copy stays about the customer.

---

## 1. What's there now (evidence)

```text
Type:        Sora (display, 500-700) + Inter (body). src/styles/fonts.css, src/styles/tokens.css:35-36,
             preloaded in index.html:9-10. Previous faces: Plus Jakarta + Inter (v5), Bricolage (v6),
             Clash Display + General Sans (v10), Sora + Inter (v11).
Background:  src/components/Atmosphere.tsx + atmosphere.css, back to front:
             ground gradient → two drifting radial lights → SignalCanvas (80 cyan "signal motes",
             random curving headings) → cyan cone behind the bolt → 3 echo rings (scale with scroll
             speed) → grain → vignette.
3D layer:    src/three/ImmersiveCanvas.tsx: electric-field shader (always-on neon filaments),
             one glass bolt, drei <Sparkles> in cyan (#00D9FF, 70 desktop / 40 lite).
Fallback:    BoltFallback.tsx: static SVG bolt + radial glow (phones under 760px, reduced motion).
```

**Why the font feels wrong.** Sora is round, wide and friendly, with soft geometric bowls. It's a "startup SaaS" face, and Sora + Inter is now one of the most common pairings on generated sites. Nothing in it is sharp, fast or cold. A brand named after a storm with a lightning bolt mark is set in the softest face on the shelf.

**Why the background is "kinda accurate" but not there yet.**

| What it does now | How it reads | What thundersnow needs |
|---|---|---|
| Motes wander in random curving directions | Space dust, or data packets | Snow driven by **one wind**, the same direction everywhere, with depth |
| Motes are cyan (`rgba(0,191,239,…)`) | Electric particles | **Ice-white snow**, so cyan stays the colour of the lightning |
| Electric-field filaments are always on | Neon veins; at 800px wide they form a shape on the right that reads as a figure | Lightning **inside the clouds**, mostly dark, lit only when it strikes |
| Echo rings expand with scroll speed | Sonar or radar, a third metaphor | Retire them. Scroll speed drives the **wind** instead |
| Nothing ever flashes | A calm night | Occasional, soft **sheet-lightning** that lights the snow for a moment |
| 3D sparkles are cyan and float | Magic dust | Snow swept past the glass bolt in the same wind |

---

## 2. Type change (**Ask first**: owner picks A, B or C)

All three were tried live on the hero at 1280×800 before writing this. All are OFL-licensed variable fonts that can be self-hosted in `public/fonts` like the current ones, so no new npm dependency.

### Option A (recommended): Hubot Sans (display) + Mona Sans (body)

- **Hubot Sans** at a condensed width (`font-stretch: 75–85%`), weight 800–900: tall, tight and fast, with flat angled cuts on the terminals that read as sheared ice. Headlines lean forward like they're in a crosswind.
- **Mona Sans** at normal width, weight 400–600, for body text, labels, buttons and inputs. It's Hubot's sister family, so the pair matches without effort, and it reads well at 14–16px.
- Both have a width axis, so one file per family covers the display, the body and the condensed numbers in the proof strip.
- **Trade-off:** GitHub made this pair and uses it on github.com. Developers may notice. For a growth agency's clients (founders, marketing leads) that's very unlikely to matter, but it's the owner's call.

### Option B: Archivo, one family

- **Archivo Narrow/Condensed** (`font-stretch: 70–75%`, weight 800–850) for display, **Archivo** at 100% width (400–600) for body.
- One family, one file, a sturdy news-grotesque voice. Less character than A, no association with another brand, and still clearly not Sora.

### Option C: Saira (display) + Inter (body)

- Squared-off, technical shapes with the most "electric" feel. It edges toward gaming and esports, and it keeps Inter, which the owner may also dislike. Listed only for comparison.

### Build steps for the chosen pair (shown for Option A)

1. **Files.** Download `HubotSans[wdth,wght].woff2` and `MonaSans[wdth,wght].woff2` (Latin, and Latin-ext split by `unicode-range` as now) from the official GitHub releases or `@fontsource-variable/hubot-sans` / `mona-sans`. Put them in `public/fonts/`. Delete the Sora and Inter files once nothing references them.
2. **`src/styles/fonts.css`.** Replace the Sora and Inter `@font-face` blocks with:
   ```css
   @font-face {
     font-family: 'Hubot Sans';
     font-style: normal;
     font-display: swap;
     font-weight: 200 900;
     font-stretch: 75% 125%;
     src: url('/fonts/hubot-sans-latin-wdth-wght.woff2') format('woff2-variations');
     unicode-range: /* same Latin range as today */;
   }
   /* + latin-ext block, + the same two blocks for 'Mona Sans' */
   ```
   Move the `avoid-ai-design-ignore` comments to the new blocks with the new date and reason ("owner chose Hubot + Mona, 2026-12-09").
3. **Metric-matched fallbacks.** Recompute `size-adjust` / `ascent-override` / `descent-override` for `'Hubot Sans Fallback'` and `'Mona Sans Fallback'` with Fontaine or Capsize. Don't copy the Sora numbers: a condensed face against Arial needs a much smaller `size-adjust`, or the first paint jumps.
4. **`src/styles/tokens.css`.**
   ```css
   --font-display: 'Hubot Sans', 'Hubot Sans Fallback', system-ui, sans-serif;
   --font-body: 'Mona Sans', 'Mona Sans Fallback', system-ui, -apple-system, 'Segoe UI', sans-serif;
   --display-stretch: 80%;          /* new: display width */
   --weight-display-heavy: 850;     /* was 700; the condensed cut needs the extra weight */
   --step-hero: clamp(2.75rem, 1.4rem + 4.8vw, 5.5rem); /* 56 → 88; condensed sets ~15% narrower */
   --step-display: 2.375rem;        /* 32 → 38, same reason */
   ```
   Add `font-stretch: var(--display-stretch)` wherever `--font-display` is applied (`.font-display`, `h1`–`h3` in `base.css`, `.hero2__title` in `hero.css:43-45`). Display tracking goes to `-0.005em` to `0`: condensed faces clog when tightened.
5. **Hero sub-line.** `.hero2__sub` uses `font-display` today (`Hero.tsx:41`). Move it to the body face (`font-body`, weight 450–500). A condensed face at 18–24px over three lines is harder to read than it needs to be.
6. **Mono stays.** JetBrains Mono keeps its one job (real values, status, timestamps).
7. **`index.html:9-10`.** Preload the two new Latin files instead of Sora and Inter.
8. **Scripts.** `scripts/qa-scroll.mjs:63-66` checks `document.fonts.check('600 48px "Sora"')` (the key is still named `bricolage`). Change it to `'800 48px "Hubot Sans"'` and rename the key. `scripts/make-og.mjs` loads Sora and Inter for `og.png`: point it at the new files and re-run `npm run og`.
9. **Checks.** Re-run `npm run qa` at 1440/1024/390 (clipped text and overflow, since every headline changes width), `npm run scan`, and a 375px screenshot of every H1 to check where lines break.

---

## 3. The thundersnow background

One idea at three scales, the way `DESIGN.md` v9 asked for "the current":

- **Page scale:** wind-driven snow across the whole page, the storm.
- **Scene scale:** sheet lightning that lights the snow now and then, and the in-cloud lightning in the shader.
- **Action scale:** **the strike.** The page's main actions are the only things that call down a bolt.

### 3.1 Snow instead of signal motes (`Atmosphere.tsx`, `SignalCanvas`)

Rename `SignalCanvas` to `SnowCanvas`. Same caps, same pause-on-hidden, same DPR cap of 1.5.

- **One wind.** Every flake moves along a shared vector: falling, blown about 20° off vertical from top-left to bottom-right. Each flake adds a small sideways wobble (`sin(t·f + phase)`), so the motion looks like snow, not rain.
- **Three depth layers.** Far: 1px, slow, alpha .25. Mid: 1.5–2px, alpha .45. Near: 3–5px, fast, alpha .7, very few of them (about 6 on desktop). Near flakes are drawn from a **pre-rendered soft sprite** (an offscreen canvas built once), never a gradient per frame and never a `filter: blur()`.
- **Colour.** New token `--snow: #EAF4FF`, light only and never text. No cyan in the snow, so cyan means lightning everywhere on the page.
- **Counts.** 110 desktop / 45 under 700px. Small flakes are `fillRect` 1–2px squares (cheaper than `arc`). If the 1440px frame-time gate gets worse than today, drop to the old 80.
- **Pointer.** Keep the existing parallax (near flakes shift more). Don't add a "flakes avoid the cursor" effect. It's a gimmick, and it costs a distance check per flake per frame.
- **Scroll is the gust.** Feed the existing `useScrollVelocity()` value into wind strength: scrolling fast drives the snow sideways and makes it streak, and it settles back when the visitor stops. This replaces the echo rings, using the same signal and no new listener.

### 3.2 Sheet lightning (new layer `atmosphere__flash`)

A storm with no lightning is just snow. One cheap layer makes it thundersnow:

- A full-viewport `div` with a radial gradient centred on `--cone-x/--cone-y` (behind the bolt), `rgba(207,239,255,1)`, base `opacity: 0`.
- A **strike** is a Web Animations API keyframe on opacity only: `0 → .16 → .04 → .11 → 0` over about 420ms (the double flicker real lightning has).
- During a strike, the snow canvas raises every flake's alpha by the same curve, so **the snow lights up**. That moment is the signature of thundersnow and the brand.
- **Ambient rhythm:** one strike every 9–16s at random while the hero or Manifesto is on screen, every 20–30s elsewhere, none in the footer.
- The cone layer (`atmosphere__cone`) gets brighter for the same 420ms, so the bolt looks lit by its own strike.

**Safety rules (not optional):**
- **Photosensitivity:** never more than one strike per 8 seconds and never more than 2 pulses per strike, well under WCAG 2.3.1's limit of 3 flashes per second. Peak opacity is capped at .16 over a soft radial, so it never becomes a full-screen white flash. Write the cap in code as a constant with a comment, so no one "tunes it up" later.
- **Reduced motion and the static tier:** no strikes at all. Snow shows as a still frame (one `draw()` call, no loop).
- **Never in the middle of a task:** no ambient strikes while focus is in any `input`, `textarea` or `select`, while the Ask palette or the mega menu is open, or while the tab is hidden.

### 3.3 The strike as the signature interaction

This is what makes the concept belong to BlizAd and not to a weather app. The storm is ambient. **The strike answers the visitor.**

- **Start a project** (hero, header, footer): on hover or keyboard focus, the 3D bolt "charges" (uses the existing aisle hover tint path, brighter and with faster filaments). On click, one strike fires just before navigation.
- **Ask BlizAd:** on submit, one strike as the results palette opens. The question went into the storm and the answer struck back.
- **Marketing / Tech / Tools links:** no strike. They keep their existing bolt tint and fan swap. Three strikes for three links would make lightning cheap.
- A strike started by an action is still limited by the "one per 8s" cap. Clicking twice fast shows one strike.
- The action never waits for the animation. Navigation and the palette happen at once; the strike plays over them.

### 3.4 The 3D layer (`src/three/ImmersiveCanvas.tsx`)

- **Electric field → lightning in the clouds.** Add a `uFlash` uniform (0 to 1), driven by the same strike curve as 3.2. Multiply the filament term by `mix(0.18, 1.0, uFlash)`: the filaments are faint at rest and burn bright during a strike. Lower the domain-warp scale a little (`uv*2.1` → `uv*1.6`) so the filaments read as branching lightning, not organic veins. This also fixes the shape at 800px wide that reads as a figure.
- **Sparkles → snow around the bolt.** Change the `<Sparkles>` colour from `#00D9FF` to `#EAF4FF` and set `count` to 50 / 30 lite. drei's `Sparkles` can't follow a wind direction. If the near-bolt snow has to match the 2D wind (worth doing in a second pass), replace it with a small `THREE.Points` field that moves along the same wind vector, passed in through `story.ts`.
- **Frost on the glass.** Optional, second pass: a faint white rim term on the bolt's transmission material, so it reads as ice-glass in a storm rather than a blue gem. One uniform, no new texture.

### 3.5 The storm clears as you scroll (**Ask first**)

The page goes from noise to a decision, so the weather can do the same. It's the clearest way to tell "storm → strike" without a word of copy:

| Section | Storm | Why |
|---|---|---|
| Hero | Full: 100% snow, ambient strikes | The noise a founder lives in, and the bolt |
| Proof, problem line | Heavy | "Most businesses juggle an ad agency, a dev shop…" is the storm |
| Builds, campaigns, marketplace | Medium | Work getting done |
| How it works, founders | Light flurries | Clearer air, real people |
| FAQ, footer | Calm: a few flakes, no strikes, the bolt mark | The decision, made in clear weather |

Implementation: add `data-storm="full|heavy|medium|light|calm"` to each home section. One `IntersectionObserver` in `Atmosphere` eases a single `stormLevel` number (0 to 1) that `SnowCanvas` uses as a multiplier on the active flake count and wind speed. There's no new scroll listener and nothing is re-spawned. Inner pages default to `light`.

### 3.6 What gets removed or retuned

| Layer | Change |
|---|---|
| `EchoRings` + `.atmosphere__echo*` | **Remove** (**Ask first**: they're in the v9/v10 contract). Scroll speed now drives the wind |
| `.atmosphere__light--a/b` | Keep. Recolour `a` from blue `rgba(8,124,250,.2)` to a cold storm-cloud tone `rgba(60,110,170,.18)`, so the blue in the sky comes from the lightning, not the backdrop |
| `.atmosphere__cone` | Keep, and it lights up with each strike (3.2) |
| Grain, vignette | Keep as they are |
| `BoltFallback` | Keep. Add the same strike-on-action (opacity on `.bolt-fallback__glow`) so phones get the signature interaction without WebGL |
| Preloader | Optional: replace the 160ms white flash with one strike from 3.2, so the first thing a visitor sees is the brand's own lightning. The once-per-session rule stays |

### 3.7 Copy (no change, on purpose)

Don't add a line explaining that BlizAd means blizzard. The tagline "Built for momentum." stays in the footer. If the owner wants one line about the name, the only place for it is `/about`, next to the founders' story, never on the home page.

---

## 4. Tokens to add (`src/styles/tokens.css`)

```css
--snow: #EAF4FF;            /* flakes and frost, light only, never text */
--flash: #CFEFFF;           /* sheet-lightning tint, opacity ≤ .16 */
--storm-cloud: #3C6EAA;     /* the drifting backdrop light, replaces the blue in light--a */
--strike-ms: 420ms;         /* one strike's length */
--strike-min-gap: 8s;       /* hard photosensitivity cap, never lower */
--wind-angle: 20deg;        /* shared by the 2D snow and the 3D snow */
```

Colour roles after the change: **ice-white = the storm, cyan = the lightning, Bolt Blue = action.** It's the same palette as v11/v12 with clearer jobs, so it isn't a rebrand.

---

## 5. Build order

1. **Type** (section 2), on its own branch, since it touches every page. Verify, then merge.
2. **Snow** (3.1), with the echo rings removed (3.6). Measure frame time at 1440 against today's numbers before going on.
3. **Sheet lightning + safety rules** (3.2), with the ambient rhythm only.
4. **The strike on actions** (3.3) + `BoltFallback` parity.
5. **Shader `uFlash` + sparkle recolour** (3.4).
6. **Storm levels per section** (3.5), only if approved.
7. `DESIGN.md` v13 entry: type, the thundersnow motif, the new tokens, the flash cap, what was removed and why.

## 6. Done means

- [ ] No Sora or Inter left in `src/`, `scripts/`, `index.html` or `public/fonts/` (`grep -ri "sora\|'inter" src scripts index.html` is empty).
- [ ] `npm run qa` passes at 1440/1024/390 and `--reduced`, with the fonts gate pointing at the new face. Frame time at 1440 is no worse than before the change.
- [ ] `npm run scan` is at 0 findings.
- [ ] No ambient strike while typing in the Ask bar, in reduced motion, or within 8s of the last strike (check by hand and with a test that counts strikes over 60s).
- [ ] At 375px: the snow runs (45 flakes), `BoltFallback` strikes on "Start a project", and no H1 breaks into an orphan word.
- [ ] A five-second look by someone who hasn't seen the site: they can say what BlizAd offers, and the background reads as "storm with lightning", not "particles".

## 7. Not checked

- **Performance isn't profiled.** The current 1440px long-task gate already fails on this machine's software WebGL (`DESIGN.md` v10). Every number here needs measuring on a real GPU and a mid-range Android phone.
- The font trial was injected into the live page from Google Fonts for comparison only. The fallback metrics, the Latin-ext coverage and the line breaks of every page under the new face haven't been checked.
- Dark mode only. The site has no light theme, and the `.scene--ice` bands cover the background, so snow there was not considered.

## Noticed in passing (outside this brief)

- At about 800px wide the 3D bolt sits behind the header and is cut off at the top of the hero (`hero2__bolt` positioning between the phone and desktop layouts).
