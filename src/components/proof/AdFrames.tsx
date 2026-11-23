import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Campaign } from '@/content/campaigns'
import { cn } from '@/lib/cn'
import { PlaceholderTag } from '@/components/PlaceholderTag'

/*
 * Real creatives shown in coded frames ("UI as imagery"). Generic frames: no platform logos or
 * trademarks, only the familiar shapes (story bar, "Sponsored", search result). Never duotone these.
 * avoid-ai-design-ignore: SD7 - v4 brief: ads shown inside the medium they ran in
 */

// lazy creatives can land after the pin measured its distance: re-measure once each settles
const refresh = () => ScrollTrigger.refresh()

function Handle({ c }: { c: Campaign }) {
  return (
    <div className="flex items-center gap-2.5 px-3 py-2.5">
      <img src={c.clientLogo} alt="" width={32} height={32} className="size-8 rounded-full object-cover ring-2 ring-accent/60" />
      <div className="leading-tight">
        <p className="text-[13px] font-semibold text-fg">{c.client}</p>
        <p className="text-[11px] text-muted">Sponsored</p>
      </div>
    </div>
  )
}

/** `/media/campaigns/<name>` → the 720/1080 WebP pair written by `npm run media`. */
const srcSet = (base: string) => `${base}-720.webp 720w, ${base}-1080.webp 1080w`

function Creative({ c, className }: { c: Campaign; className: string }) {
  return c.creative ? (
    <img
      src={`${c.creative}-720.webp`}
      srcSet={srcSet(c.creative)}
      sizes="300px"
      alt={`${c.client} sample ad: ${c.headline}`}
      loading="lazy"
      decoding="async"
      onLoad={refresh}
      className={cn('object-cover', className)}
    />
  ) : (
    <div className={cn('bg-[radial-gradient(90%_70%_at_30%_20%,color-mix(in_oklab,var(--accent)_45%,transparent),var(--bg-elev-2)_70%)]', className)} />
  )
}

export function PhoneFrame({ c, className }: { c: Campaign; className?: string }) {
  const story = c.format === 'story'
  return (
    <div className={cn('relative w-[var(--phone-w,min(300px,80vw))] shrink-0 rounded-[44px] border border-line-strong bg-[#0d0d12] p-2.5 shadow-[0_50px_100px_-30px_rgba(43,75,255,0.45)]', className)}>
      <div className="absolute left-1/2 top-4 z-20 h-6 w-24 -translate-x-1/2 rounded-full bg-black" aria-hidden />
      <div className={cn('relative overflow-hidden rounded-[36px] bg-bg', story ? 'aspect-[9/19]' : 'aspect-[9/18]')}>
        {story ? (
          <>
            <Creative c={c} className="absolute inset-0 size-full" />
            {/* static fades so the handle and the CTA read on any photo, as real stories do */}
            <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/70 to-transparent" aria-hidden />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/60 to-transparent" aria-hidden />
            <div className="absolute inset-x-3 top-10 h-0.5 rounded bg-fg/30" aria-hidden>
              <div className="h-full w-2/3 rounded bg-fg" />
            </div>
            <div className="absolute inset-x-0 top-12">
              <Handle c={c} />
            </div>
            <div className="absolute inset-x-4 bottom-6 rounded-full bg-fg py-2.5 text-center text-sm font-semibold text-bg">{c.cta}</div>
          </>
        ) : (
          <div className="pt-10">
            <Handle c={c} />
            <Creative c={c} className="block aspect-[4/5] w-full" />
            <div className="flex items-center justify-between border-b border-line px-3 py-2.5 text-[13px] font-semibold text-fg">
              {c.cta}
              <span aria-hidden>›</span>
            </div>
            <p className="px-3 pt-2 text-[12px] leading-snug text-muted">
              <span className="font-semibold text-fg">{c.client}</span> {c.headline}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export function SearchFrame({ c, className }: { c: Campaign; className?: string }) {
  return (
    <div className={cn('w-[min(420px,86vw)] shrink-0 rounded-3xl border border-line-strong bg-elev p-5 font-sans shadow-[0_50px_100px_-30px_rgba(43,75,255,0.45)]', className)}>
      <div className="mb-5 flex items-center gap-3 rounded-full border border-line bg-bg px-4 py-2.5 text-sm text-muted">
        <span aria-hidden>⌕</span>
        {c.headline.toLowerCase()}
      </div>
      <p className="text-[12px] text-muted">
        <span className="font-semibold text-fg">Sponsored</span> {c.url}
      </p>
      <p className="mt-1 text-lg font-medium leading-snug text-accent-2">{c.headline}</p>
      <p className="mt-1 text-sm text-muted">{c.cta}</p>
      {c.thumbs?.length ? (
        <div className="mt-4 grid grid-cols-3 gap-2" aria-hidden>
          {c.thumbs.map((t) => (
            <img key={t} src={`${t}-720.webp`} alt="" loading="lazy" decoding="async" onLoad={refresh} className="aspect-square w-full rounded-xl object-cover" />
          ))}
        </div>
      ) : null}
      <div className="mt-5 space-y-2" aria-hidden>
        {[90, 70, 80].map((w) => (
          <div key={w} className="h-2 rounded bg-fg/10" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  )
}

/** One slide: frame + giant metric (or, until a metric is confirmed, the ad's own line). */
export function CampaignSlide({ c, i = 0 }: { c: Campaign; i?: number }) {
  // a small alternating tilt so the row reads as ads laid on a table, not a slide deck (transform only)
  const tilt = ['md:-rotate-2', 'md:rotate-[1.5deg]', 'md:-rotate-1'][i % 3]
  return (
    <article className="campaign-slide flex shrink-0 flex-col gap-8 pr-[4vw] md:flex-row md:items-end md:gap-8">
      <div className={cn('transition-transform duration-500 ease-out-expo md:hover:rotate-0', tilt)}>
        {c.format === 'search' ? <SearchFrame c={c} /> : <PhoneFrame c={c} />}
      </div>
      <div className="w-[min(19rem,80vw)] pb-8">
        <p className="eyebrow text-accent-2">
          {c.client} <span className="text-subtle">/</span> {c.format === 'search' ? 'Search' : 'Paid social'}
        </p>
        {!c.confirmed && (
          <p className="mt-3">
            <PlaceholderTag label="Sample ad" />
          </p>
        )}
        {c.metric.confirmed ? (
          <>
            <p className="mt-4 font-display text-[clamp(3rem,6vw,5.5rem)] font-bold leading-[0.85] tracking-[-0.05em] text-fg">{c.metric.value.value}</p>
            <p className="mt-3 text-lg text-muted">{c.metric.value.label}</p>
          </>
        ) : (
          <p className="mt-4 font-display text-[clamp(1.75rem,3vw,2.75rem)] font-semibold leading-[0.95] tracking-[-0.03em] text-fg">
            “{c.headline}”
          </p>
        )}
      </div>
    </article>
  )
}
