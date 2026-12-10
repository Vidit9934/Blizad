import { BoltIcon } from '@/components/BoltMark'
import { BoltGlyph } from '@/components/ui/Glyphs'
import { proofFigures } from '@/content/proof'
import './hero-core.css'

const READINGS = proofFigures.filter((figure) => figure.hero).slice(0, 2)

/**
 * The hero's signature (v14, from the Blizzard concept): the mark held in a frosted squircle, ringed by two orbits
 * and a halo. Tapping it calls a bolt down onto it (`data-strike`, handled by strike.ts: pointer, Enter, Space);
 * every bolt charges the page for 650ms (`html.struck`) and the core glows with it. Under reduced motion strikes are
 * off, so the button is still focusable and labelled but nothing animates; it does not navigate anywhere.
 * Readings are the hero-flagged proof figures, with their honest labels. Round 3: they sit in a row of two equal glass
 * cards UNDER the stage, never over the block, so a bolt (which lands on the mark's <svg>) never crosses a card.
 */
export function HeroCore() {
  return (
    <div className="core">
      <div className="core__stage">
        <span className="core__orbit" aria-hidden />
        <span className="core__orbit core__orbit--dashed" aria-hidden />
        <span className="core__halo" aria-hidden />
        <button type="button" className="core__ice glass" data-strike aria-label="Call down a lightning strike">
          <BoltIcon className="core__mark" gradient />
          <span className="core__hint" aria-hidden>
            Tap to strike <BoltGlyph className="core__hint-bolt" />
          </span>
        </button>
      </div>
      {READINGS.length > 0 && (
        <ul role="list" className="core__readings">
          {READINGS.map((figure) => (
            <li key={figure.label} className="core__reading glass">
              <b>{figure.value}</b>
              <span>{figure.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
