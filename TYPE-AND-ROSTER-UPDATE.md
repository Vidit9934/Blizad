# BlizAd: type system and client roster update plan

**Date:** 2026-12-09 · **Scope:** site-wide type, plus the client roster ("Brands that moved with us.", `src/components/proof/ClientRoster.tsx` inside `src/scenes/home/ProofNumbers.tsx`) · **Method:** `vidit-specialist-frontend-designer` (`review` + research, plan only, no source edited)
**Update 2026-12-10:** section 2 (new face) was tried and reverted (the owner stays on Hubot Sans + Mona Sans). Section 3's role scale was shelved: snapping sizes to it changed the look too much, so the original sizes are kept as `--fs-*` tokens (see `CLAUDE.md`). Section 4 (client index) is still to build; avatar plates are done for Migrato and Enabled Technologies.
**Status:** proposal. It **supersedes section 2 (type) of `THUNDERSNOW-UPDATE.md`**. That plan's Option A (Hubot Sans condensed + Mona Sans) was built, and the owner still doesn't find it attractive. Items marked **Ask first** need a yes before anyone builds them. Record the result in `DESIGN.md` as **v13**.

**See it before deciding:** `design-review/type-specimen.html` sets the current type and five candidates side by side. Each block has the same hero, roster heading and proposed client index. To open it, run this from the project root:

```powershell
python -m http.server 4190 --bind 127.0.0.1
```

Then open http://127.0.0.1:4190/design-review/type-specimen.html. It's a review file only and isn't in `public/`, so it never ships. Candidate fonts load from Fontshare and Google Fonts for the comparison.

---

## 1. Diagnosis

```text
Verdict: The new face isn't the main problem. The type has no system: 37 hand-tuned negative
         trackings written for older fonts now squeeze a condensed face, and the client list
         shouts louder than its own heading.
Reviewed: Home at 1440×900 and 375×812 (running build on :4181), the user's 1860px screenshot,
          src/styles/{tokens,base,fonts}.css, proof.css, market.css, every *.css under src/.
Measured: 127 font-size declarations, 60 distinct values, 54 on the --step-* tokens.
          37 × `letter-spacing: -0.02em`. Weights in use: 300/400/475/500/600/650/700/850.
          Roster at 1440: H2 30.7px Hubot 80% weight 600; list 43px Hubot 100% UPPERCASE
          weight 600; 12 names in 7 ragged rows.
Performance: not profiled (type and layout only; no new script or animation is proposed).
```

### Why the current type isn't attractive

1. **Condensed face, tight tracking.** `--display-stretch: 80%` narrows Hubot Sans, and `.display-sm` (`market.css:30`) and 36 other rules still apply `-0.02em` tracking, a value written for Sora and Clash Display. Condensed letters need **more** space, not less. In "Brands that moved with us." the letters touch, which is the cramped look in the screenshot.
2. **Two widths of one face side by side.** Headings are 80% width (`base.css:72-75`). The roster, buttons, nav and titles are 100% or 90% (`.t-title`, `base.css:231`). Across the page the texture changes for no reason the reader can see.
3. **Inverted hierarchy.** The roster names (43px, uppercase) are 40% bigger than their own heading (30.7px). The heading reads like a caption under the list.
4. **No scale in practice.** The tokens define 7 steps, but 73 of 127 font sizes bypass them (for example `.display-sm` is `clamp(1.75rem, 3vw, 2.75rem)` and `.rollcall` is `clamp(1.9rem, 4.2vw, 4rem)`). Every section invented its own size, so nothing lines up from one section to the next.
5. **Hubot Sans + Mona Sans is GitHub's own pairing.** That was flagged as a risk in the last plan. Condensed and heavy, it reads as a developer tool more than a growth brand.

The face history is part of the diagnosis: Plus Jakarta + Inter (v5) → Bricolage (v6) → Clash Display + General Sans (v10) → Sora + Inter (v11) → Hubot + Mona (now). Five swaps in two months. A sixth swap without a type system will disappoint in the same way, so **section 3 (the system) matters more than section 2 (the face).**

### Why the roster looks unarranged

1. **The rag is set by the names, not by a grid.** It's one flowing inline sentence (`proof.css:22-40`), so each row ends wherever a name happens to fit. At 1440 that's 7 rows of 1, 2 or 3 names, and the right edge zig-zags by up to 40% of the width.
2. **Avatars are inconsistent.** Some are full-bleed photos, some are logos letterboxed on white or black, one is bright yellow and one bright green. At `0.8em` they're too small to recognise and loud enough to break up every line.
3. **Line-height 1.05 on uppercase.** The rows nearly touch, and the tail of the Q in "HARMONIQ" runs into the line below.
4. **The footer row floats.** "12 brands shown" (mono, left) and "See the work" (right) sit far below the list and aren't tied to it.
5. **On phones** the list drops to a flat 1.75rem and wraps the same way, as a block of ragged caps.

---

## 2. The face (**Ask first**: owner picks)

### What the research says to avoid

These are now read as defaults or "generated" tells: **Inter, Space Grotesk, Satoshi, Geist, Manrope, Plus Jakarta, Instrument Serif, Unbounded, Syne** ([aiskill.market](https://aiskill.market/blog/banning-inter-the-font-tell), [925studios](https://www.925studios.co/blog/ai-slop-design-tells), [fontalternatives: neo-grotesk fatigue](https://fontalternatives.com/blog/neo-grotesk-fatigue-2026/)). Bricolage is "the most-installed new sans of the past two years" ([madegooddesigns](https://madegooddesigns.com/best-new-google-fonts-2026/)) and was already tried here. Skip all of them.

### Candidates (all set in the specimen)

| | Display + body | Source, licence | Character | Fit for BlizAd | Risk |
|---|---|---|---|---|---|
| **A** | **Cabinet Grotesk 800 + Switzer 400-600** | Fontshare (Indian Type Foundry, Ahmedabad), ITF Free Font License, free for commercial use ([ITF](https://www.indiantypefoundry.com/news/introducing-fontshare), [licence guide](https://licenseorg.com/guide/fonts/fontshare)) | Punchy, compact grotesk with sharp, slightly quirky details (single-storey feel in the `a`, flat cut terminals). Confident at 800 without being condensed | **Recommended.** Reads as a brand, not a tool. Made by an Indian foundry, which is a true, quiet detail for a Raipur company. Switzer is a calm neo-grotesk with Devanagari cuts available from ITF if Hindi pages ever come | Not OFL: confirm the FFL text allows self-hosting the woff2 (Fontshare offers web kits for download) |
| B | Clash Grotesk 600 + Switzer | Fontshare, ITF FFL | Reverse-stress neo-grotesk, crisp and sharp | Good, slightly colder than A | Sibling of Clash Display, which v10 used and then replaced |
| C | Funnel Display 700 + Funnel Sans | Google Fonts, OFL ([specimen](https://fonts.google.com/specimen/Funnel+Display/about)) | "Tight, slightly condensed display sans", poster and sports feel | A pun on the marketing funnel | Sets the hero in 3 lines on phones, and it's another condensed face, which is what the owner just turned down |
| D | Panchang 700 (headlines only) + Switzer | Fontshare, ITF FFL | Extra-wide, low and fast: a horizon line, wind-swept | The most ownable and the closest to "storm sweeping across". Would be the signature | Headlines grow by about a third; 3 lines on phones; only for H1/H2, never for lists or UI |
| E | Hubot Sans 112% + Mona Sans (re-set, not replaced) | Already self-hosted | Wide, heavy, smooth | No new files, the cheapest fix | Still GitHub's pairing |

**Recommendation: A, Cabinet Grotesk + Switzer.** If the owner wants more drama, use **D's Panchang for the hero H1 only**, with Cabinet for every other heading. One signature line, and the rest stays readable.

### Build steps for A

1. **Files.** From Fontshare, download the web kits for Cabinet Grotesk (500, 700, 800) and Switzer (variable, or 400/500/600). Put the Latin woff2 files in `public/fonts/` and delete the Hubot and Mona files once nothing references them. Keep JetBrains Mono.
2. **`src/styles/fonts.css`.** New `@font-face` blocks for `'Cabinet Grotesk'` and `'Switzer'` (`font-display: swap`, the same Latin `unicode-range` split). Recompute the two metric-matched fallbacks with Fontaine or Capsize. Don't reuse the Hubot numbers.
3. **`src/styles/tokens.css`.** Set `--font-display: 'Cabinet Grotesk', 'Cabinet Grotesk Fallback', system-ui, sans-serif` and `--font-body: 'Switzer', 'Switzer Fallback', system-ui, sans-serif`. Delete `--display-stretch` (no width axis), and delete `font-stretch` in `base.css:74`, `base.css:220`, `base.css:231` and `hero.css:44`.
4. **`index.html`.** Preload the two new Latin files instead of Hubot and Mona.
5. **Scripts.** Point `scripts/qa-scroll.mjs`'s font gate at `'800 48px "Cabinet Grotesk"'`, point `scripts/make-og.mjs` at the new files, and re-run `npm run og`.
6. Then apply section 3. The face alone won't fix the page.

---

## 3. The type system (do this whichever face wins)

One scale, one set of roles, and no hand-written sizes or trackings in component CSS.

| Role (class) | Use | Size | Weight | Tracking | Line height |
|---|---|---|---|---|---|
| `.t-hero` | the one H1 per page | `clamp(2.75rem, 1rem + 5vw, 5.5rem)` (44 → 88) | 800 | -0.03em | 1.0 |
| `.t-display` | section H2s ("Brands that moved with us.") | `clamp(2rem, 1.2rem + 2.4vw, 3rem)` (32 → 48) | 800 | -0.025em | 1.05 |
| `.t-statement` | the problem line, quotes | `clamp(1.75rem, 1rem + 2vw, 2.75rem)` | 500 | -0.015em | 1.15 |
| `.t-title` | card titles, H3, **roster names** | `clamp(1.375rem, .9rem + 1.2vw, 2rem)` (22 → 32) | 700 | -0.015em | 1.1 |
| `.t-lead` | hero sub-line, intros (body face) | 1.125 → 1.5rem | 450-500 | 0 | 1.4 |
| `.t-body` | body face | 1rem | 400 | 0 | 1.6 |
| `.t-small` | meta, captions (body face) | 0.875rem | 500 | 0 | 1.5 |
| `.t-mono` | real values, counts, timestamps | 0.75rem | 500 | 0.02em | 1.2 |

The tracking values are for Cabinet Grotesk. For any other face, set them once in this table and nowhere else. The rule: **headings may track tighter as they grow, body text never.**

Rules:
- Put the table in `tokens.css` as `--step-*`, `--track-*` and `--lh-*` variables, and the role classes in `base.css`. Components use a role class or the variables, never a raw number.
- Delete the 37 `letter-spacing: -0.02em` declarations and the 73 off-scale `font-size`s, one stylesheet at a time (`market.css`, `home.css`, `pages.css`, `nav.css`, `footer.css`, `faq.css`, `proof.css`, `aisle.css`, `website-builder.css`), swapping each for the nearest role.
- Weights: 400 / 500 / 700 / 800 only. Delete 300, 475, 650 and 850.
- A heading is always bigger than the content it introduces (fixes the roster inversion).
- `.display-sm` in `market.css:25-31` becomes `.t-display`.
- **Done check:** `grep -rn "letter-spacing: -\|font-size: [0-9c]" src --include=*.css` returns only `tokens.css` and `base.css`.

---

## 4. The roster: a ruled two-column client index

### The pattern and why

Studios that show many clients well use an **index**, not a tag cloud. Examples: Area 17's three-column Swiss "Client Index" ([section](https://maxibestof.one/sections/area-17-section-list-johj4x)), and Blackpizza's two-column dark editorial client index ([section](https://maxibestof.one/sections/blackpizza-section-case-studies-i7rbw9)). Every row has the same height and the same parts in the same place, so the eye scans down a column instead of hunting along a ragged line. Twelve names in two columns gives six even rows, which is systematic and still fills the width.

### Anatomy (prototyped live on :4181 and in the specimen)

```text
Brands that moved with us.                                12 brands shown   See the work →
───────────────────────────────────────────   ───────────────────────────────────────────
01   (●)   FLP India                    ↗      02   (●)   Vestige                      ↗
───────────────────────────────────────────   ───────────────────────────────────────────
03   (●)   Kushwaha Homes               ↗      04   (●)   ConnectX Events              ↗
───────────────────────────────────────────   ───────────────────────────────────────────
 …                                              …
11   (●)   Migrato                              12   (●)   Brusio Rebelle
───────────────────────────────────────────   ───────────────────────────────────────────
```

- **Head row:** H2 left (`.t-display`), with the count (`.t-mono`) and "See the work →" (`.t-small`, underlined) on the right, on the same baseline. Remove the separate `.proof2__foot` under the list, so the meta sits with the title it describes.
- **Grid:** `grid-template-columns: repeat(2, minmax(0, 1fr))`, `column-gap: 64px`. Each column fills top to bottom, so the order reads 01, 02 across and down, like a book.
- **Row:** `grid-template-columns: 28px 44px 1fr 20px`, `gap: 16px`, `min-height: 84px`, a 1px `--line` rule on top, and one closing rule under the whole list.
  1. **Number:** `01`–`12` in `.t-mono`, `--muted`, from a CSS counter. It's the position in the list, not a claim.
  2. **Avatar:** 44px circle, greyscale at rest (`filter: grayscale(1)` on a static image is fine; the "no filter" rule in `CLAUDE.md` is about moving layers). Full colour on row hover or focus.
  3. **Name:** `.t-title` (22 → 32px), sentence case as each brand writes it, not uppercase. "Enabled Technologies" may wrap to two lines inside its own cell; the grid stays square.
  4. **↗** only for rows with a link (`cl.href`), `aria-hidden`. Unlinked rows (Migrato, Brusio Rebelle) show nothing there, which is true.
- **Hover/focus:** keep the existing Blitz Blue → white sweep on the name and the 4:5 `RevealCard` that follows the cursor. Drop the "dim every other row to 0.28" rule: in a calm grid it isn't needed and it hides the list. The focus ring moves to the whole row link (`outline-offset: 4px`).
- **Later, when claims are confirmed:** once `sector` and `work` in `clients.ts` are `confirmed: true`, a `.t-small` muted line appears under the name ("Real estate · Lead generation"). The grid already has room. Nothing unconfirmed renders, as today.
- **Order:** keep the current curated order. The first three match the hero's "Trusted by FLP India, Vestige, Kushwaha Homes and 9 more", so the two lists agree.

### Avatars: make them one set (**content task**)

The source images aren't consistent, and no CSS fixes that. Re-export all 12 from `media-src/clients/` through `npm run media` as one set: the logo mark centred on a solid plate with 18% padding. Use a white plate when `logoOnDark: false` and the `--raised` navy plate when `logoOnDark: true` (the field already exists in `clients.ts`). Full-bleed photos (Vestige, KMF Media) get their logo mark instead, or keep the photo if that's what the brand uses on Instagram. Ask the team. Never redraw or "clean up" a client's logo; only the plate and padding change.

### Phones (under 560px)

Twelve 84px rows would be a full screen of list. Use **two compact columns of tiles** instead: avatar 40px above the name (`.t-small`, weight 600), 2 × 6, `row-gap: 24px`. That's about 560px tall, with no numbers and no arrows (the whole tile is the link). Between 560 and 900px: one column of rows at `min-height: 64px`.

### Code changes (small)

- `ClientRoster.tsx`: the markup stays a `<ul role="list">` of 12 `<li>`. Move the `<img>` before the name and wrap the row content in the link when `cl.href` exists (so the whole row is clickable and focusable). Add `<span className="rollcall__go" aria-hidden>↗</span>`. Delete the `avoid-ai-design-ignore: SD4` comment: the giant uppercase index is gone.
- `proof.css:22-98`: replace the inline-flow rules with the grid above. Delete `overflow-wrap: anywhere`, `white-space: nowrap`, the `0.8em` avatar and the `vertical-align` hack written for Clash Display.
- `ProofNumbers.tsx:83-95`: move `ROSTER.shown` and `ROSTER.link` into a head row beside the H2, and give the H2 `t-display`.
- The `data-reveal="lines"` split-free path still works on the `<ul>`, since the rows are now real lines.

### Alternative B (if the owner wants to keep the big typographic wall)

Keep the flowing sentence, but make it orderly: **remove the avatars from the line** (they appear only in the hover card), separate names with a cyan `/`, set `text-wrap: balance` so the rows come out even, use `.t-display` size at weight 700, line height 1.18, and uppercase only if the face holds it (Cabinet does). It was prototyped live on :4181 during this review and is tidier than today. It's still a wall, though: it can't take sector labels later, and it doesn't scan.

---

## 5. Build order

1. Type system tokens + role classes (section 3) with the current face, so the system is tested first.
2. Swap the face (section 2) once the owner picks. Only `fonts.css`, `tokens.css`, `index.html` and two scripts change.
3. Roster grid (section 4) + head row.
4. Avatar re-export (content task, can run in parallel).
5. `DESIGN.md` v13: the chosen faces and why, the role table, the roster pattern, and "no raw sizes or trackings in component CSS".

## 6. Done means

- [ ] `npm run qa` passes at 1440/1024/390 and `--reduced` (fonts gate, clipped text, overflow, words per scene).
- [ ] `npm run scan` is at 0 findings, with the SD4 ignore removed because the pattern is gone.
- [ ] The grep in section 3 returns only `tokens.css` and `base.css`.
- [ ] Roster at 1440: 6 even rows in 2 columns, every avatar the same size and plate, the H2 visibly bigger than the names. At 375: a 2 × 6 tile grid, no horizontal scroll.
- [ ] Keyboard: Tab reaches each linked row in order, the focus ring is visible, and the unlinked rows are skipped.
- [ ] A five-second look by someone new: "who has this team worked with?" is answered, and the section looks like a list someone designed.

## 7. Not checked

- **Performance not profiled.** No change is expected (no new script; a static `grayscale` filter on 12 small images).
- The ITF Free Font License text wasn't read in full. Confirm that self-hosting and modifying the woff2 files is allowed before shipping A, B or D.
- Fallback metrics for the new faces aren't computed yet, so the first paint may jump until they are.
- Inner pages (`/work`, `/about`, aisle pages) weren't screenshotted with the new roles. Check every H1 at 375px for orphan words after step 1.
- The avatars were judged at display size only; the original files in `media-src/clients/` weren't opened.

## Sources

- [Banning Inter: why font defaults are the slop tell](https://aiskill.market/blog/banning-inter-the-font-tell)
- [AI slop fonts and gradients (925 Studios)](https://www.925studios.co/blog/ai-slop-design-tells)
- [Neo-grotesk fatigue 2026](https://fontalternatives.com/blog/neo-grotesk-fatigue-2026/)
- [Best new Google Fonts of 2026 (Made Good Designs)](https://madegooddesigns.com/best-new-google-fonts-2026/)
- [Funnel Display on Google Fonts](https://fonts.google.com/specimen/Funnel+Display/about)
- [Introducing Fontshare (Indian Type Foundry)](https://www.indiantypefoundry.com/news/introducing-fontshare)
- [Fontshare licence guide](https://licenseorg.com/guide/fonts/fontshare)
- [Area 17 client index (section library)](https://maxibestof.one/sections/area-17-section-list-johj4x)
- [Blackpizza client index (section library)](https://maxibestof.one/sections/blackpizza-section-case-studies-i7rbw9)
