import type { ReactNode } from 'react'
import type { Campaign } from '@/content/campaigns'
import { CLIENTS } from '@/content/clients'
import { cn } from '@/lib/cn'

/*
 * Ads shown on the phone they run on ("UI as imagery"): a Meta feed post, an Instagram story, a mobile
 * search result. Generic frames: no platform logos or trademarks, only the familiar shapes (story bars,
 * "Sponsored", a search result). Never duotone these. The screen is a size container, so every piece of
 * UI inside scales with the phone (cqw units). The campaigns reel (Campaigns.tsx) shows one at a time.
 * avoid-ai-design-ignore: SD7 - v4 brief: ads shown inside the medium they ran in
 */

/** `/media/campaigns/<name>` → the 720/1080 WebP pair written by `npm run media`. */
const srcSet = (base: string) => `${base}-720.webp 720w, ${base}-1080.webp 1080w`

function Creative({ c, className, src, sizes = '340px' }: { c: Campaign; className: string; src?: string; sizes?: string }) {
  const base = src ?? c.creative
  return base ? (
    <img
      src={`${base}-720.webp`}
      srcSet={srcSet(base)}
      sizes={sizes}
      width={720}
      height={900}
      alt=""
      loading="lazy"
      decoding="async"
      className={cn('object-cover', className)}
      style={c.focus ? { objectPosition: c.focus } : undefined}
    />
  ) : (
    <div className={cn('bg-[radial-gradient(90%_70%_at_30%_20%,color-mix(in_oklab,var(--accent)_45%,transparent),var(--bg-elev-2)_70%)]', className)} />
  )
}

/** Client avatar on the plate its artwork needs (clients.ts `logoOnDark`: navy when true, white when false). */
export function ClientAvatar({ c, className }: { c: Campaign; className?: string }) {
  const onDark = CLIENTS.find((x) => x.name === c.client)?.logoOnDark ?? true
  return (
    <img
      src={c.clientLogo}
      alt=""
      width={64}
      height={64}
      loading="lazy"
      decoding="async"
      className={cn('shrink-0 rounded-full object-contain', onDark ? 'bg-[var(--midnight-deep)]' : 'bg-white', className)}
    />
  )
}

function Handle({ c, light = false }: { c: Campaign; light?: boolean }) {
  return (
    <div className="flex items-center gap-[3.5cqw] px-[4.5cqw] py-[3cqw]">
      <ClientAvatar c={c} className="size-[11cqw] ring-2 ring-cyan/60" />
      <div className="leading-tight">
        <p className={cn('text-[5cqw] font-semibold', light ? 'text-white' : 'text-fg')}>{c.client}</p>
        <p className={cn('text-[3.9cqw]', light ? 'text-white/75' : 'text-muted')}>Sponsored</p>
      </div>
    </div>
  )
}

/** Meta feed post. Top padding (cqw, like the bars) leaves room for the reel's story bars. */
function FeedScreen({ c }: { c: Campaign }) {
  return (
    <div className="absolute inset-0 bg-[var(--midnight-deep)] pt-[19cqw]">
      <Handle c={c} />
      <Creative c={c} className="block aspect-[4/5] w-full" />
      <div className="flex items-center justify-between bg-[color-mix(in_oklab,var(--cyan)_14%,var(--midnight-raised))] px-[4.5cqw] py-[3.4cqw] text-[4.8cqw] font-semibold text-fg">
        {c.cta}
        <span aria-hidden>›</span>
      </div>
      <p className="px-[4.5cqw] pt-[3.4cqw] text-[4.4cqw] leading-snug text-muted">
        <span className="font-semibold text-fg">{c.client}</span> {c.headline}
      </p>
    </div>
  )
}

/** Instagram story: full-bleed creative, handle on top, CTA pill at the bottom. */
function StoryScreen({ c }: { c: Campaign }) {
  return (
    <div className="absolute inset-0 bg-black">
      <Creative c={c} className="absolute inset-0 size-full" />
      {/* static fades so the handle, the line and the CTA read on any photo, as real stories do */}
      <div className="absolute inset-x-0 top-0 h-[26%] bg-gradient-to-b from-black/70 to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-black/80 via-black/40 to-transparent" aria-hidden />
      <div className="absolute inset-x-0 top-[18cqw]">
        <Handle c={c} light />
      </div>
      <p className="absolute inset-x-[7cqw] bottom-[17%] font-display text-[8.4cqw] font-semibold leading-[1.05] tracking-[-0.02em] text-white">
        {c.headline}
      </p>
      <div className="absolute inset-x-[7cqw] bottom-[6%] rounded-full bg-white py-[3.4cqw] text-center text-[4.8cqw] font-semibold text-[#07070a]">
        {c.cta}
      </div>
    </div>
  )
}

/** Mobile search results page with the sponsored result on top and its image extensions. */
function SearchScreen({ c }: { c: Campaign }) {
  return (
    <div className="absolute inset-0 bg-[var(--midnight-deep)] px-[5cqw] pt-[21cqw]">
      <div className="flex items-center gap-[2.4cqw] rounded-full border border-line-strong bg-[var(--midnight-raised)] px-[4cqw] py-[2.8cqw] text-[4.2cqw] text-fg">
        <span aria-hidden className="text-muted">⌕</span>
        {c.headline.toLowerCase()}
      </div>
      <div className="mt-[6cqw] rounded-[4cqw] border border-line bg-[var(--midnight-raised)] p-[4.5cqw]">
        <p className="text-[3.6cqw] text-muted">
          <span className="font-semibold text-fg">Sponsored</span> · {c.url}
        </p>
        <p className="mt-[1.6cqw] text-[6.2cqw] font-semibold leading-[1.15] text-cyan">{c.headline}</p>
        <p className="mt-[1.6cqw] text-[4cqw] leading-snug text-muted">{c.cta}</p>
        {c.thumbs?.length ? (
          <div className="mt-[3.6cqw] grid grid-cols-3 gap-[2cqw]" aria-hidden>
            {c.thumbs.map((t) => (
              <Creative key={t} c={{ ...c, focus: undefined }} src={t} sizes="120px" className="aspect-square w-full rounded-[2.4cqw]" />
            ))}
          </div>
        ) : null}
      </div>
      {/* organic results below the ad: shape only */}
      <div className="mt-[7cqw] space-y-[6cqw] px-[1cqw]" aria-hidden>
        {[70, 56].map((w) => (
          <div key={w} className="space-y-[2cqw]">
            <div className="h-[2.6cqw] rounded bg-cyan/25" style={{ width: `${w}%` }} />
            <div className="h-[2cqw] rounded bg-fg/10" style={{ width: `${w + 22}%` }} />
            <div className="h-[2cqw] rounded bg-fg/10" style={{ width: `${w + 8}%` }} />
          </div>
        ))}
      </div>
    </div>
  )
}

/** The screen for one campaign, by format. */
export function AdScreen({ c }: { c: Campaign }) {
  if (c.format === 'story') return <StoryScreen c={c} />
  if (c.format === 'search') return <SearchScreen c={c} />
  return <FeedScreen c={c} />
}

/** Phone shell: notch above everything; children are the screen layers. */
export function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('device device--phone', className)}>
      <div className="device__screen aspect-[9/19.5]">
        {children}
        <div className="absolute left-1/2 top-[2.2%] z-30 h-[3.4%] w-[30%] -translate-x-1/2 rounded-full bg-black" aria-hidden />
      </div>
    </div>
  )
}

/** Screen-reader description of one ad (the frames themselves are imagery). */
export function describe(c: Campaign) {
  return `${c.confirmed ? '' : 'Sample '}${c.channel} ad for ${c.client}: “${c.headline}”`
}
