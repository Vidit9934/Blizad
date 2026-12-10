import { FEATURED } from '@/content/clients'
import { cn } from '@/lib/cn'
import './proof.css'

/** Hero trust strip: overlapping client logos on a uniform light plate + one line. The first proof a visitor sees. */
export function TrustStack({ label = 'Brands that grew with the BlizAd team', className }: { label?: string; className?: string }) {
  return (
    // Under 480px the label drops below the avatars so it never runs under the last logo.
    <div className={cn('flex flex-col items-start gap-2 min-[480px]:flex-row min-[480px]:items-center min-[480px]:gap-3', className)}>
      <div className="flex -space-x-2.5">
        {FEATURED.map((c, i) => (
          <img
            key={c.id}
            src={c.logo}
            alt={c.name}
            width={40}
            height={40}
            loading="eager"
            decoding="async"
            className="trust-logo relative size-10 shrink-0 rounded-full border-2 border-bg"
            style={{ zIndex: FEATURED.length - i }}
          />
        ))}
      </div>
      <p className="text-sm text-muted">{label}</p>
    </div>
  )
}
