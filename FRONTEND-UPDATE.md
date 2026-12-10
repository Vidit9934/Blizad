# BlizAd home page: frontend update plan

**Date:** 2026-12-09 · **Scope:** home page `/` (the production build served by `vite preview` on :4181) · **Method:** the `vidit-specialist-frontend-designer` skill (`landing review` + the web floor)
**Status:** applied 2026-12-09 (Phases 1 to 4; headline option B, full section merge, eyebrows and extra accents removed, Campaigns retitled). Recorded as DESIGN.md v12. Page height is about 11,200px at 1280 against the 10,500px target. Original proposal text below. Items marked **Ask first** change the owner-approved identity or structure in `DESIGN.md` v11 and need a yes before anyone builds them.

> Read `DESIGN.md` (v11) and `CLAUDE.md` before building any of this. Where this plan conflicts with them, they win until the owner approves the change, and the approved change gets written back into `DESIGN.md` as v12.

---

## 1. Diagnosis

```text
Design diagnosis
Verdict: A confident, well-engineered page that names three categories, hides the offer
         under the fold, and makes a stranger scroll 15,000px past a catalogue shown twice
         before meeting the people who'd do the work.
Stack: React 18 + vite-react-ssg, Tailwind v4 (no preflight) + hand-written CSS, GSAP/Lenis,
       framer-motion, three.js (R3F). Web only.
Reviewed: Home, running build at 375 / 768 / 1280 / 1920, reduced motion, 200% zoom,
          8px-blur focal test, DOM probe, detector on src/. Top tasks: (1) understand what
          BlizAd does and for whom, (2) start a project / WhatsApp.
Score: 15/24 Admitted  Task path 2 · Truth 2 · Native fit 3 · States ~3 · Access 3 · Specificity 2
Conversion: 1/8 pass  Focal P · Offer F · Subhead W · CTA F · Visual W · Proof W · Numbers W · Sections F
Performance: Not profiled. Static leads: three.js canvas chunk (~236 KB) plus GSAP, Lenis and
             framer-motion on one page; 14 sections / 15,057px at 1280; DESIGN.md records the
             1440px long-task gate failing with the 3D layer on (software GL, not a real GPU).
```

### Critical
None found. No blocked task, no inaccessible primary control, no console errors, no horizontal scroll at 375 or at 200% zoom.

### Noticeable
1. **No primary CTA in the first screen** at 1280×800 or 375×812. The first main-content CTA starts at **908px** (1280) and **845px** (375, below the 812px fold). At 375 the 3D bolt takes about the top 300px. `src/scenes/home/Hero.tsx:41-55` → move the CTA row up (see Phase 1).
2. **The headline names categories, not an offer.** "MARKETING. TECH. TOOLS." + "Built for momentum." doesn't say what a founder gets. The real offer sits in a 16–18px muted paragraph below the fold (`Hero.tsx:42-45`). → Phase 1, **Ask first** on the headline wording.
3. **The hero has four competing entry points:** the Ask bar, a 20px-tall "Or start a project" text link, a rotating "Start a project" badge, and the nav CTA (plus WhatsApp). The probe also counts "Start a project" ×4 on the page. `Hero.tsx:46-54` → one primary action in the hero.
4. **No testimonials on the page.** `src/content/testimonials.ts:12-18` holds illustrative quotes with `confirmed: false`, and they correctly don't render. On a service site this is the biggest missing piece of trust. → Collect real quotes (Section 4); build the slot now so it switches on when they're confirmed.
5. **"Campaigns we've run." sits over sample creatives tagged "Sample ads"** under real client names (Kushwaha Homes, Doz Dripz, Migrato). The title claims something the tag denies. `src/scenes/home/Campaigns.tsx:104-107`, `src/content/campaigns.ts:41-50` → retitle while unconfirmed, or swap in the real ads (Phase 2).
6. **The catalogue appears twice.** The split scene ("Every growth move. Three aisles.", `SplitScene.tsx`) and the marketplace shelf ("Pick an aisle. Or pick a goal.") list the same offerings (Meta Ads & lead generation, Google Ads, LinkedIn advertising…). The Stack builder and the Tools section then add two more catalogue-style scenes before any proof of craft. → Merge (Phase 2, **Ask first**).
7. **The problem comes after the solution.** "Why one counter" (`Manifesto.tsx`), the page's only statement of the visitor's pain, is section 9 of 14, after four catalogue scenes. It's also a written promise with no proof next to it. → Move it to right after proof and keep it to one line (Phase 2).
8. **"How it works" hides three of its four steps.** Inactive steps sit at `opacity: .45` (`src/scenes/home/market.css:566-571`), which brings the step numbers to about **2.2:1** and dims the step text, under reduced motion too. Readers need that text. → Inactive steps at ≥ 4.5:1 for text (use a colour step, not opacity); keep the highlight on the active one.
9. **Mobile trust line collides with the avatars.** At 375 the "Brands that grew with the BlizAd team" label runs under the last avatar (`src/components/proof/TrustStack.tsx`). → Stack the label under the avatars below 480px, or add a gap.

### Minor
- **Pointer targets under 24px tall:** "Or start a project" 112×20 (`Hero.tsx:48-50`) and "Join the waitlist" 103×20 (`ToolsSpotlight.tsx:63`) → `min-block-size: 24px` (44px on touch) through padding, in `src/styles/a11y.css`.
- **Small Bolt Blue labels fail contrast:** the aisle tag "Marketing" (12px, #0A7CFF on raised #11223A) is **4.06:1**. Keep the hue and lighten it for small text: #2E8CFF = 4.80:1, #3D95FF = 5.28:1 (checked). Add a `--bolt-text` token; don't hard-code it.
- **Ambiguous link names:** "Visit site" ×3 (`Builds.tsx:152`) → visually-hidden suffix "Visit TuneFry site", etc.
- **Tracked-caps eyebrows on every section** ("01 — TRACK RECORD", "02 — CAMPAIGNS"… 9 of them) plus a cyan second half on nearly every H2 (`"Pick an aisle. Or pick a goal."`, `"Two brains. One counter."`…). Together these read as the current dark-SaaS template, not as BlizAd. DESIGN.md allows the accent phrases deliberately (SD5), so this is **Ask first**: keep the cyan accent for the hero and one more moment, and drop the numbered eyebrows.
- **The page is long:** 14 sections and 15,057px at 1280; about 1,250 visible words.
- *(Out of scope, `/website-builder`)* `src/content/websiteBuilder.ts:75` reads "Something went wrong. Please try again." → give a cause and a next step, e.g. "We couldn't finish this one. Try again, or send us the description on WhatsApp."

### Ask first
- **Headline and hero copy** (Phase 1). DESIGN.md locks the three hero words and the tagline.
- **Section merge and new order** (Phase 2). It changes the owner-approved v11 home order.
- **Fewer accent-word headings and numbered eyebrows** (Phase 3).
- **Showing the proof figures** (`src/content/proof.ts:20-23`, all `confirmed: false`). The v4 owner decision shows them without a tag. Before launch they need verifying (CLAUDE.md "Before launch"), or rewording if the founder's personal history can't be separated from the company's.

### Waived (brand, recorded in DESIGN.md)
- `gradient-text` on `.electric` hover (`hero.css:126-134`) and the roll-call sweep (`proof.css:44-52`): brand-mandated, hover/focus only.
- ALL-CAPS hero words, Night Navy + Bolt Blue/Cyan, the 3D bolt, Sora/Inter: owner-approved v11 identity.

### Detector hits checked and not reported
- 9× `focus-removed`: the inputs sit in containers with a `:focus-within` ring (e.g. `.askbar:focus-within`, `hero.css:119-122`), and there's a global `:focus-visible` style (`base.css:104-108`). They're false positives. `lead-form.css:7` is a programmatic focus target for the error summary, which is acceptable.
- `clickable-div` `Nav.tsx:95` is the mega-menu dim scrim, `aria-hidden`, with Escape and outside-click already closing the menu. Acceptable.
- The remaining hits (`status-dot`, `hover-scale`, `transition-all`, `glow-shadow`, `sparkle-icon` in the 3D shader) are minor and either deliberate or out of the home scope. Run `npm run scan` (the project's own scanner) as the gate.

### Worth keeping
- **The honesty system.** `Claim`/`confirmed: false`, `check-claims.mjs`, and testimonials that stay hidden until real. Most sites get this wrong, and BlizAd gets it right.
- **Real proof of craft.** TuneFry, My Life Choices and SCDM Accelerator are live platforms, credited by name, with real stacks.
- **Founder-led differentiator.** "The marketing brain" + "The tech brain" is specific, true and memorable.
- **Content without JS and under reduced motion,** SSG, no horizontal scroll, a working global focus ring, one-at-a-time FAQ with `<details>`.
- **A 4-step process** that already exists ("From first message to momentum"), and a footer that acts as the one closing CTA.

### Not checked
- Performance on a real GPU or phone (not profiled; DESIGN.md says the same).
- Ask-bar results, the contact form's error states and the WhatsApp handoff (not submitted).
- Screen-reader pass (no AT run). Keyboard tab order wasn't walked end to end.
- Inner pages (`/marketing`, `/tech`, `/tools`, `/work`, `/contact`…).
- The offering covers and "How it works" media were blank in the full-page reduced-motion capture (probably lazy-loaded below the fold during the capture, not a bug). Confirm in a real browser.
- Light mode: the site is dark-only by design.

---

## 2. Direction

For the owner's approval before Phase 1. It's built around the v11 brand, not a new one.

| Line | Proposal |
|---|---|
| **Product** | One Raipur team that runs your ads and search, builds your website or app, and gives you the tools to follow up, under one plan and one bill. |
| **Use** | A founder or marketing lead, often on a phone, deciding in under a minute whether to message. |
| **Character** | Fast, exact, plain-spoken. |
| **Bright spot** | The hero (offer + bolt) and the proof row. Everything else stays quiet navy. |
| **Signature / Motif** | The bolt and its "current" (already the brand), now carrying **real work**: the hero fan shows the three live builds and, once confirmed, real client ads, so the motif explains the offer instead of only decorating it. |
| **Offer** | See the Phase 1 headline options. |
| **Proof** | Usable now: 12 real client names and logos, 3 live builds, the founders. Waiting on confirmation: the spend figures (`proof.ts`), campaign metrics (`campaigns.ts`), and every testimonial. |

---

## 3. Implementation plan

Do the phases in order. Before the first edit: `node <skill-dir>/scripts/record.js src` (it saves every link, handler, id and route). After the last edit, `record.js --check` must report nothing missing.

### Phase 1: Hero: the offer and one CTA in the first screen (highest impact)

Files: `src/scenes/home/Hero.tsx`, `src/scenes/home/hero.css`, `src/components/hero/AisleHeadline.tsx`, `src/components/proof/TrustStack.tsx`, copy in `src/content/site.ts`.

1. **Headline.** Write all the copy first. Two options, A recommended:
   - **A (keeps the locked identity).** Keep "MARKETING. TECH. TOOLS." as the visual H1 and promote the offer to a real subheading at `--step-lead`+ (24–32px, white, not muted), directly under the words:
     > **More customers from your ads, your search and your website, planned and built by one team.**
     "Built for momentum." moves down to the footer only (it's already there). The 16px paragraph (`Hero.tsx:42-45`) is deleted, because the subheading replaces it.
   - **B (offer-first; needs the owner to release the locked hero words).**
     > H1: **Turn ad spend into customers.**
     > Sub: **Meta, Google and LinkedIn ads, the website they land on and the tools that follow up, run by one Raipur team.**
     The three aisle words become a row of links under the CTA (Marketing · Tech · Tools → `/#marketplace`).
   - Don't write "managed by the founders" or "results guaranteed" unless the owner confirms it is literally true.
2. **One primary CTA.** Put **Start a project** (the existing `.btn` primary, gradient fill with dark ink) immediately under the subheading. WhatsApp sits beside it as the quiet secondary. The Ask bar stays, *below* the CTA row, as "Not sure? Ask BlizAd". Remove the rotating badge from the hero (it duplicates the CTA), or keep it as a non-interactive ornament with `aria-hidden` and no link. Remove the "Or start a project" text link.
3. **Fold check.** The headline, subheading and CTA must be fully visible at **1280×800** and **375×812**. On mobile, shrink the bolt fallback stage so the CTA lands above 812px (or put the bolt behind/after the headline below 760px; the stills-only tier already applies there).
4. **Trust line.** Avatars at least 36px; the label never overlaps them (stack it below them under 480px). Copy: "Trusted by FLP India, Vestige, Kushwaha Homes and 9 more". Names only, as `credentials.ts` requires: "as a client" wording, no third-party marks beyond what `clients.ts` already ships.
5. **Hero fan with real work (motif).** `AisleFan.tsx` already fans offering covers beside the aisle words. In the resting state, show the three live builds (`src/content/builds.ts`, the same screenshots `Builds.tsx` uses), and confirmed campaign creatives when there are any. Keep it `aria-hidden` (the content lives down the page) and on the right, per the fan rules in CLAUDE.md.

**Acceptance:** blur the 1280×800 screenshot by 8px and the headline still dominates. A stranger who reads only the first screen can say what BlizAd does and what to click. One filled button in the hero. Measured: CTA top < 800 at 1280 and < 812 at 375.

### Phase 2: Section order: proof, problem, work, choose, process, people (**Ask first**)

Current: Hero / Split / Proof / Campaigns / Shelf / Stack / Tools / Manifesto / Builds / Roster / How / Founders / FAQ / Footer (14).
Proposed (10):

| # | Section | Source today | Change |
|---|---|---|---|
| 1 | Hero | `Hero.tsx` | Phase 1 |
| 2 | **Proof** | `ProofNumbers.tsx` + `ClientsRoster.tsx` | Merge: figures and the 12 client names in one band, directly after the hero. Put the attribution note ("founder's cumulative experience…") at ≥ 14px, not fine print. Lead with outcome metrics (cost per lead, ROAS, leads/month) as soon as `clients.ts` results are confirmed; spend managed is an input, not an outcome. |
| 3 | **Problem** | `Manifesto.tsx` | Cut to one line + one visual: "Most businesses juggle an ad agency, a dev shop, a host and five tools that don't talk. Every handover leaks money." The "three agencies vs one counter" idea already exists in the 3D `setFracture`; reuse it as the visual. |
| 4 | **The work** | `Builds.tsx` + `Campaigns.tsx` | Right after the problem, the proof that solves it. Builds first (real and live). Campaigns: while `unconfirmed`, retitle to **"How we'd advertise you."** with the Sample tag, or hide the desk until one campaign is confirmed. Never keep "Campaigns we've run." over sample creatives. |
| 5 | **Choose** | `MarketplaceShelf.tsx` (+ `SplitScene.tsx`, `StackScene.tsx`) | One catalogue. Delete the split scene (its aisle cards repeat the shelf). The shelf's "Or pick a goal" filter already does the Stack builder's job, so fold the Ask/stack demo into the shelf head or move it to `/tools`. |
| 6 | Tools | `ToolsSpotlight.tsx` | Keep it compact: one row of three cards, or move it to `/tools` with a single link from the shelf. |
| 7 | How it works | `HowItWorks.tsx` | Keep the 4 steps. Fix the inactive-step contrast (Noticeable #8). Title as a promise: "Four steps, then steady growth." or keep "From first message to momentum." |
| 8 | **People + testimonials** | `Founders.tsx` + new `Testimonials.tsx` | Founders, then a testimonials grid that renders **only confirmed entries** from `testimonials.ts` (name, role, company, specific result) and is hidden when there are none. No avatars from random-face services, no initials posing as people. |
| 9 | FAQ | `Close.tsx` → `HomeFaq` | Unchanged. |
| 10 | Footer (closing CTA) | `Footer.tsx` | Add one low-pressure line above the buttons: **"Let's see if this makes sense for your business."** Keep "Built for momentum." as the wordmark line. |

Constraints from CLAUDE.md that still hold: Builds stays the only ScrollTrigger pin; scenes other than hero/Builds stay ≤ 170vh; `data-3d` stays on Hero and Manifesto (and the split scene's stage moves or goes with it: update `ImmersiveCanvas.tsx` poses); the word budget gate in `qa-scroll.mjs` is updated for the new section list.

**Acceptance:** ≤ 10 sections; no offering listed twice; problem → work → choose → process → people → CTA in that order; the page is about 30% shorter at 1280 (target ≤ 10,500px).

### Phase 3: Specificity: less template, more BlizAd (**Ask first** on items 1–2)

1. **Eyebrows.** Drop the numbered tracked-caps eyebrows ("01 — TRACK RECORD"…) from the home scenes; the H2s do the work. If the owner wants a wayfinding device, the existing chapter edge-label is the one place for it.
2. **Accent words.** The cyan second phrase stays on the hero only (and at most one other moment, e.g. the problem line). The other H2s go single-colour, with hierarchy from size and weight, matching DESIGN.md's own "One accent per screen" and "emphasise a whole line, never one word" rules.
3. **Motion.** Keep the bolt, the Builds pin and the How-it-works media. Hover-scale on offering covers and `transition-all` (`MarketplaceShelf.tsx:35,78`, `StackBuilder.tsx:95`, `OfferingCover.tsx:19,23`) → name the transitioned properties and drop the scale (or make it ≤ 1.02 on the image only).

### Phase 4: Floor fixes (no approval needed; can go first)
- Targets ≥ 24px (44px on touch): `Hero.tsx:48-50`, `ToolsSpotlight.tsx:63` → `src/styles/a11y.css`.
- `--bolt-text: #3D95FF` (5.28:1 on raised, 6.00:1 on ground) for Bolt Blue text under 18px; update `tokens.css` and DESIGN.md's palette line.
- "How it works": inactive steps use `color: var(--muted)` (7.3:1) instead of `opacity: .45` (`market.css:566-571`).
- TrustStack overlap at ≤ 480px.
- "Visit site" → "Visit TuneFry site" (visually hidden suffix), `Builds.tsx:152`.

---

## 4. Content the owners need to supply (blocks Phase 2's proof)
1. **3–6 real testimonials:** name, role, company, one specific result, permission to publish. Set `confirmed: true` only on those.
2. **One confirmed campaign:** the real creative plus one metric from the ad-account report (`campaigns.ts`).
3. **Outcome numbers** across clients (median cost per lead, ROAS, or leads/month) for `clients.ts` results.
4. **Verification of the spend figures** in `proof.ts`, or a decision to word them as founder history only.
5. **A yes/no on headline option A or B,** and on the section merge.

---

## 5. Verification (run after each phase)
- `npm run build` (includes `check-claims.mjs`), `npm run scan` = 0, `npm run qa` and `npm run qa -- --reduced`.
- Screenshots at 375 / 768 / 1280 / 1920 and 200% zoom; the 8px-blur focal test at 1280×800.
- `node <skill-dir>/scripts/detect.js src --platform web` on the changed files; `node <skill-dir>/scripts/record.js --check`.
- Tab from the address bar through the hero: Start a project is reachable within 4 Tab stops, and the focus ring shows on every stop.
- Fresh-eyes test: show only the after screenshots plus "Raipur growth company: ads, websites, tools" to someone (or a fresh sub-agent) and ask what BlizAd offers and what they'd click after 5 seconds.

### Conversion checklist (all must pass before calling it done)
- [ ] A stranger can say what BlizAd does and for whom from the hero alone
- [ ] One dominant element and one primary CTA above the fold, with the headline, subheading and CTA visible at 1280×800 and 375×812
- [ ] The headline/subheading names an outcome; the subheading adds how + the differentiator
- [ ] The hero visual carries real work, not only the logo
- [ ] Proof directly after the hero, real, outcome-first when confirmed, nothing repeated
- [ ] Problem → work → choose → process → people → CTA
- [ ] Testimonials real, or the slot hidden and listed in Section 4
- [ ] No catalogue shown twice; no unproven promise section
- [ ] One motif (the bolt/current) across the page; no more than about 80 words per screen outside the product screens
- [ ] No horizontal scroll at 375; nothing clipped at 200%
