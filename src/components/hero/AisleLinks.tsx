import { cn } from '@/lib/cn'
import { AISLES, AISLE_ORDER, type Aisle } from '@/content/offerings'
import { useMarketplace } from '@/components/marketplace/store'
import { story } from '@/components/immersive/story'

/**
 * Marketing · Tech · Tools: three real links under the hero CTA. Hovering or focusing one deals that aisle's
 * offerings into the hero fan, tints the 3D bolt (`story.hoverAisle`) and steps it back.
 */
export function AisleLinks({ hover, onHover }: { hover: Aisle | null; onHover: (a: Aisle | null) => void }) {
  const { goToAisle } = useMarketplace()
  const set = (a: Aisle | null) => {
    onHover(a)
    story.hoverAisle = a
  }
  return (
    <nav aria-label="Aisles" className="hero2__aisles">
      <ul role="list" className="flex flex-wrap items-center gap-x-6 gap-y-1">
        {AISLE_ORDER.map((aisle) => (
          <li key={aisle}>
            <a
              href="/#marketplace"
              onClick={(e) => {
                e.preventDefault()
                goToAisle(aisle)
              }}
              onMouseEnter={() => set(aisle)}
              onMouseLeave={() => set(null)}
              onFocus={() => set(aisle)}
              onBlur={() => set(null)}
              data-cursor="Explore"
              className={cn(
                'electric text-cta font-display text-lg font-semibold no-underline transition-opacity duration-300',
                hover && hover !== aisle && 'opacity-50',
              )}
            >
              {AISLES[aisle].label}
              <span className={AISLES[aisle].text}>.</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
