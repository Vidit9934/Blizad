import { CLIENTS, FEATURED, type Client } from '@/content/clients'
import { LoopBand } from '@/components/ui/LoopBand'
import { useMarqueeHover } from '@/lib/useMarqueeHover'
import { cn } from '@/lib/cn'
import './proof.css'

/** Under the hero AskBar: overlapping client avatars + one line. The first proof a visitor sees. */
export function TrustStack({ label = 'Brands that grew with the Blizad team', className }: { label?: string; className?: string }) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="flex -space-x-2.5">
        {FEATURED.map((c, i) => (
          <img
            key={c.id}
            src={c.logo}
            alt={c.name}
            width={36}
            height={36}
            loading="eager"
            decoding="async"
            className="relative size-9 rounded-full border-2 border-bg object-cover"
            style={{ zIndex: FEATURED.length - i }}
          />
        ))}
      </div>
      <p className="text-sm text-muted">{label}</p>
    </div>
  )
}

function Chip({ client }: { client: Client }) {
  return (
    <span className="client-chip mr-4 inline-flex shrink-0 items-center gap-3 rounded-full border border-line bg-elev/60 py-2 pl-2 pr-5 transition-colors duration-300 hover:border-line-strong">
      <img src={client.logo} alt="" loading="lazy" decoding="async" width={40} height={40} className="size-10 rounded-full object-cover" />
      <span className="whitespace-nowrap font-display text-lg font-semibold tracking-tight text-fg">{client.name}</span>
    </span>
  )
}

/**
 * Full-bleed band of client chips (round avatar + name), two rows drifting in opposite directions.
 * The name carries the design; the avatar is the badge (the source images are mixed IG avatars).
 * Slows on hover through useMarqueeHover (playbackRate, no jump).
 */
// avoid-ai-design-ignore: L4 - v4 brief client band (names lead, avatars are badges)
export function ClientBand() {
  const ref = useMarqueeHover<HTMLElement>({ slow: 0.2 })
  const half = Math.ceil(CLIENTS.length / 2)
  const rows = [CLIENTS.slice(0, half), CLIENTS.slice(half)]
  return (
    <section ref={ref} aria-label="Brands we have worked with" className="grid gap-3 overflow-hidden border-y border-line bg-bg py-10">
      <ul className="visually-hidden">
        {CLIENTS.map((c) => (
          <li key={c.id}>{c.name}</li>
        ))}
      </ul>
      {rows.map((row, r) => (
        <div key={r} aria-hidden>
          <LoopBand seconds={48 + r * 8} reverse={r === 1}>
            {row.map((c) => (
              <Chip key={c.id} client={c} />
            ))}
          </LoopBand>
        </div>
      ))}
    </section>
  )
}
