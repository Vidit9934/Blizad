import type { Campaign } from '@/content/campaigns'
import { cn } from '@/lib/cn'

/*
 * Ads shown inside the devices they run on ("UI as imagery"): phones for Meta feed and story, a laptop
 * for search, a tablet for the landing page the ad leads to. Generic frames: no platform logos or
 * trademarks, only the familiar shapes (story bar, "Sponsored", a search result). Never duotone these.
 * Each screen is a size container, so every piece of UI inside scales with the device (cqw units).
 * avoid-ai-design-ignore: SD7 - v4 brief: ads shown inside the medium they ran in
 */

/** `/media/campaigns/<name>` → the 720/1080 WebP pair written by `npm run media`. */
const srcSet = (base: string) => `${base}-720.webp 720w, ${base}-1080.webp 1080w`

function Creative({ c, className, sizes = '320px' }: { c: Campaign; className: string; sizes?: string }) {
  return c.creative ? (
    <img
      src={`${c.creative}-720.webp`}
      srcSet={srcSet(c.creative)}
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

function Handle({ c, light = false }: { c: Campaign; light?: boolean }) {
  return (
    <div className="flex items-center gap-[3.5cqw] px-[4.5cqw] py-[3.5cqw]">
      <img src={c.clientLogo} alt="" width={40} height={40} className="size-[12cqw] rounded-full object-cover ring-2 ring-accent/60" />
      <div className="leading-tight">
        <p className={cn('text-[5.4cqw] font-semibold', light ? 'text-white' : 'text-fg')}>{c.client}</p>
        <p className={cn('text-[4.2cqw]', light ? 'text-white/75' : 'text-muted')}>Sponsored</p>
      </div>
    </div>
  )
}

/** Phone: Meta feed (`format: 'feed'`) or story (`'story'`). */
export function PhoneDevice({ c }: { c: Campaign }) {
  const story = c.format === 'story'
  return (
    <div className="device device--phone">
      <div className="device__screen aspect-[9/19.5]">
        <div className="absolute left-1/2 top-[2.2%] z-20 h-[3.4%] w-[32%] -translate-x-1/2 rounded-full bg-black" aria-hidden />
        {story ? (
          <>
            <Creative c={c} className="absolute inset-0 size-full" />
            {/* static fades so the handle and the CTA read on any photo, as real stories do */}
            <div className="absolute inset-x-0 top-0 h-[24%] bg-gradient-to-b from-black/75 to-transparent" aria-hidden />
            <div className="absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-black/65 to-transparent" aria-hidden />
            <div className="absolute inset-x-[4cqw] top-[8%] h-[0.8cqw] rounded bg-white/35" aria-hidden>
              <div className="h-full w-2/3 rounded bg-white" />
            </div>
            <div className="absolute inset-x-0 top-[9.5%]">
              <Handle c={c} light />
            </div>
            <div className="absolute inset-x-[6cqw] bottom-[5%] rounded-full bg-white py-[3.6cqw] text-center text-[5.2cqw] font-semibold text-[#07070a]">{c.cta}</div>
          </>
        ) : (
          <div className="pt-[9%]">
            <Handle c={c} />
            <Creative c={c} className="block aspect-[4/5] w-full" />
            <div className="flex items-center justify-between border-b border-line px-[4.5cqw] py-[3.5cqw] text-[5cqw] font-semibold text-fg">
              {c.cta}
              <span aria-hidden>›</span>
            </div>
            <p className="px-[4.5cqw] pt-[3cqw] text-[4.6cqw] leading-snug text-muted">
              <span className="font-semibold text-fg">{c.client}</span> {c.headline}
            </p>
            {/* the next post peeking in, so the feed reads as a feed (shape only) */}
            <div className="mt-[6cqw] flex items-center gap-[3.5cqw] px-[4.5cqw]" aria-hidden>
              <div className="size-[12cqw] rounded-full bg-fg/10" />
              <div className="space-y-[1.6cqw]">
                <div className="h-[2.4cqw] w-[30cqw] rounded bg-fg/15" />
                <div className="h-[2cqw] w-[18cqw] rounded bg-fg/10" />
              </div>
            </div>
            <div className="mt-[3.5cqw] aspect-square w-full bg-[linear-gradient(160deg,color-mix(in_oklab,var(--accent)_30%,var(--bg-elev))_0%,var(--bg-elev)_70%)]" aria-hidden />
          </div>
        )}
      </div>
    </div>
  )
}

/** Laptop: a search results page with the sponsored result on top. */
export function LaptopDevice({ c }: { c: Campaign }) {
  return (
    <div className="device device--laptop">
      <div className="device__lid">
        <div className="device__screen aspect-[16/10] bg-[#0c0c11]">
          <div className="px-[4cqw] pt-[3.2cqw]">
            <div className="flex w-[62%] items-center gap-[1.4cqw] rounded-full border border-line bg-bg px-[2cqw] py-[1.1cqw] text-[1.55cqw] text-muted">
              <span aria-hidden>⌕</span>
              {c.headline.toLowerCase()}
            </div>
            <div className="mt-[3cqw] max-w-[62%]">
              <p className="text-[1.3cqw] text-muted">
                <span className="font-semibold text-fg">Sponsored</span> {c.url}
              </p>
              <p className="mt-[0.4cqw] text-[2.3cqw] font-medium leading-snug text-accent-2">{c.headline}</p>
              <p className="mt-[0.4cqw] text-[1.5cqw] text-muted">{c.cta}</p>
            </div>
            {/* image extensions: three 4:3 tiles across the results column width (they were slivers inside the 62% text column) */}
            {c.thumbs?.length ? (
              <div className="mt-[1.6cqw] grid w-[86%] grid-cols-3 gap-[1.4cqw]" aria-hidden>
                {c.thumbs.map((t) => (
                  <img key={t} src={`${t}-720.webp`} width={720} height={540} alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-[1cqw] object-cover object-center" />
                ))}
              </div>
            ) : null}
            <div className="max-w-[62%]">
              {/* organic results below the ad: shape only */}
              <div className="mt-[2.6cqw] space-y-[2.2cqw]" aria-hidden>
                {[78, 64, 72].map((w) => (
                  <div key={w} className="space-y-[0.7cqw]">
                    <div className="h-[1.1cqw] rounded bg-accent-2/25" style={{ width: `${w * 0.55}%` }} />
                    <div className="h-[0.8cqw] rounded bg-fg/10" style={{ width: `${w}%` }} />
                    <div className="h-[0.8cqw] rounded bg-fg/10" style={{ width: `${w - 14}%` }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="device__base" aria-hidden />
    </div>
  )
}

/** Tablet: the landing page a feed ad leads to (its creative as the hero, its line and CTA). */
export function TabletDevice({ c }: { c: Campaign }) {
  return (
    <div className="device device--tablet">
      <div className="device__screen aspect-[3/4] bg-[#0c0c11]">
        <div className="flex items-center gap-[2.4cqw] px-[5cqw] py-[3.6cqw]">
          <img src={c.clientLogo} alt="" width={32} height={32} className="size-[7cqw] rounded-full object-cover" />
          <span className="text-[3.6cqw] font-semibold text-fg">{c.client}</span>
        </div>
        <Creative c={c} sizes="420px" className="block aspect-[16/10] w-full" />
        <div className="px-[5cqw] pt-[4.5cqw]">
          <p className="font-display text-[7cqw] font-semibold leading-[1.02] tracking-[-0.02em] text-fg">{c.headline}</p>
          <div className="mt-[4cqw] space-y-[2.4cqw]" aria-hidden>
            <div className="h-[8cqw] rounded-[2cqw] border border-line bg-bg" />
            <div className="h-[8cqw] rounded-[2cqw] border border-line bg-bg" />
          </div>
          <div className="mt-[3.6cqw] rounded-full bg-accent py-[3cqw] text-center text-[3.8cqw] font-semibold text-white">{c.cta}</div>
        </div>
      </div>
    </div>
  )
}

/** Screen-reader description of one device (the frames themselves are imagery). */
export function describe(c: Campaign, where: string) {
  return `${c.confirmed ? '' : 'Sample '}${where} for ${c.client}: “${c.headline}”`
}
