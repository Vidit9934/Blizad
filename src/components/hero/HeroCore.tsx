import { BoltIcon } from '@/components/BoltMark'
import { proofFigures } from '@/content/proof'
import './hero-core.css'

const READINGS = proofFigures.filter((figure) => figure.hero).slice(0, 2)

/**
 * The hero's signature (v14, from the Blizzard concept): the mark held in a frosted squircle, ringed by two orbits
 * and a halo. Tapping it calls a bolt down onto it (`data-strike`, handled by strike.ts: pointer, Enter, Space);
 * every bolt charges the page for 650ms (`html.struck`) and the core glows with it. Under reduced motion strikes are
 * off, so the button is still focusable and labelled but nothing animates; it does not navigate anywhere.
 * Readings are the hero-flagged proof figures, with their honest labels.
 */
export function HeroCore() {
  return (
    <div className="core">
      <span className="core__orbit" aria-hidden />
      <span className="core__orbit core__orbit--dashed" aria-hidden />
      <span className="core__halo" aria-hidden />
      <button type="button" className="core__ice glass" data-strike aria-label="Call down a lightning strike">
        <BoltIcon className="core__mark" gradient />
        <span className="core__hint label" aria-hidden>
          Tap to strike
        </span>
      </button>
      {READINGS.map((figure, index) => (
        <div key={figure.label} className={`core__reading core__reading--${index + 1} glass`}>
          <span className="label">{figure.label}</span>
          <b>{figure.value}</b>
        </div>
      ))}
    </div>
  )
}
