import { CLIENTS } from '@/content/clients'
import { RevealCard, useRevealCard } from './RevealCard'
import './proof.css'

/**
 * Client index: a ruled two-column list, one row per client with the same parts in the same place
 * (number, avatar, name, arrow), so the eye scans down a column instead of hunting along a ragged line.
 * The whole row is the link when the client has an href. Hover or focus a row: the name fills Blitz Blue to
 * white (background-clip sweep, paint only), the avatar goes from greyscale to colour and the 4:5 reveal card
 * follows the cursor. Still a list of 12 for screen readers (<ul role="list">).
 * Under 900px it is one column, under 560px two compact tiles per row (proof.css).
 */
export function ClientRoster() {
  const card = useRevealCard()
  const c = card.active === null ? null : CLIENTS[card.active]

  return (
    <div ref={card.box} className="relative" onPointerMove={card.onMove} onPointerLeave={card.onLeave}>
      <ul role="list" className="rollcall" data-reveal="lines">
        {CLIENTS.map((cl, i) => {
          const parts = (
            <>
              <img src={cl.logo} alt="" width={44} height={44} loading="lazy" decoding="async" className="rollcall__avatar" />
              <span className="rollcall__name">{cl.name}</span>
              <span className="rollcall__go" aria-hidden>
                {cl.href ? '↗' : ''}
              </span>
            </>
          )
          return (
            <li key={cl.id} className="rollcall__item" data-on={card.active === i || undefined} onPointerEnter={() => card.setActive(i)}>
              {cl.href ? (
                <a
                  href={cl.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="View"
                  className="rollcall__row"
                  onFocus={(e) => card.focusAt(i, e.currentTarget)}
                  onBlur={() => card.setActive(null)}
                >
                  {parts}
                </a>
              ) : (
                <span className="rollcall__row">{parts}</span>
              )}
            </li>
          )
        })}
      </ul>
      <RevealCard client={c} style={card.style} />
    </div>
  )
}
