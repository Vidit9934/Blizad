import { CLIENTS } from '@/content/clients'
import { RevealCard, useRevealCard } from './RevealCard'
import './proof.css'

/**
 * v5 roll call: the client index as one flowing sentence of names, each followed by its round
 * avatar where a comma would go. Hover or focus a name: it fills Blitz Blue to white (background-clip
 * sweep, paint only), the others dim, and the 4:5 reveal card follows the cursor.
 * Still a list of 12 for screen readers (<ul role="list"> with inline items).
 * Touch / reduced motion: no floating card, names wrap at 1.75rem (proof.css).
 */
export function ClientRoster() {
  const card = useRevealCard()
  const c = card.active === null ? null : CLIENTS[card.active]

  return (
    <div ref={card.box} className="relative" onPointerMove={card.onMove} onPointerLeave={card.onLeave}>
      {/* avoid-ai-design-ignore: SD4 - v4 brief: giant uppercase brand index (negative tracking) */}
      <ul role="list" className="rollcall" data-reveal="lines" data-active={card.active !== null || undefined}>
        {CLIENTS.map((cl, i) => {
          const name = cl.href ? (
            <a
              href={cl.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="View"
              className="rollcall__name"
              onFocus={(e) => card.focusAt(i, e.currentTarget)}
              onBlur={() => card.setActive(null)}
            >
              {cl.name}
            </a>
          ) : (
            <span className="rollcall__name">{cl.name}</span>
          )
          return (
            <li key={cl.id} className="rollcall__item" data-on={card.active === i || undefined} onPointerEnter={() => card.setActive(i)}>
              {name}
              <img src={cl.logo} alt="" width={64} height={64} loading="lazy" decoding="async" className="rollcall__avatar" />
            </li>
          )
        })}
      </ul>
      <RevealCard client={c} style={card.style} />
    </div>
  )
}
