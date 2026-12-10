import { cn } from '@/lib/cn'
import { AISLES, type Offering } from '@/content/offerings'

/**
 * 16:10 offering cover (marketplace cards + hero aisle fan). Uses `offering.image` when it exists;
 * until then a coded glow in the aisle's colour, so a missing file never shows a broken image.
 */
export function OfferingCover({ o, eager = false, className }: { o: Offering; eager?: boolean; className?: string }) {
  return (
    <div className={cn('relative aspect-[16/10] w-full overflow-hidden bg-elev-2', className)} aria-hidden>
      {o.image ? (
        <img
          src={o.image}
          alt=""
          width={640}
          height={400}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="size-full object-cover transition-[scale] duration-700 ease-out-expo group-hover:scale-[1.02]"
        />
      ) : (
        <div
          className="size-full opacity-70 transition-[scale] duration-700 ease-out-expo group-hover:scale-[1.02]"
          style={{ background: `radial-gradient(120% 90% at 20% 0%, color-mix(in oklab, ${AISLES[o.aisle].hex} 55%, transparent) 0%, transparent 62%)` }}
        />
      )}
    </div>
  )
}
