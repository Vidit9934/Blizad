import { useId } from 'react'
import { cn } from '@/lib/cn'
import '@/components/proof/proof.css'

const rgb = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3))

interface Props {
  src: string
  alt: string
  /** CSS aspect-ratio, e.g. "4/5", "16/10", "1/1". */
  ratio?: string
  /** Darkest tone (default --bg). */
  shadow?: string
  /** Lightest tone (default --accent-2). */
  highlight?: string
  /** Reveal the original colours on hover. */
  colorOnHover?: boolean
  priority?: boolean
  srcSet?: string
  sizes?: string
  /** Adds the ±6% scroll parallax (big images only; needs useSceneReveals on the scene). */
  parallax?: boolean
  className?: string
}

/**
 * The "BlizAd duotone": one art direction for mismatched photos (founders, roster covers, work).
 * Shadows map to --bg, highlights to --accent-2, plus static grain; full colour on hover.
 * Never use it on campaign creatives: ads must look like the real ads.
 */
export function DuotoneImage({
  src,
  alt,
  ratio = '4/5',
  shadow = '#0B1626',
  highlight = '#5CC8FF',
  colorOnHover = true,
  priority = false,
  srcSet,
  sizes,
  parallax = false,
  className,
}: Props) {
  const id = 'dt' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const s = rgb(shadow)
  const h = rgb(highlight)
  // parallax drifts ±6%, so the picture is oversized by 12% to never show an edge
  const img = cn(
    'absolute inset-x-0 w-full object-cover transition-[scale,opacity] duration-700 ease-out-expo group-hover:scale-[1.04]',
    parallax ? '-top-[6%] h-[112%]' : 'inset-y-0 h-full',
  )
  return (
    <div className={cn('group relative overflow-hidden bg-elev', className)} style={{ aspectRatio: ratio }} data-reveal="image">
      <svg className="absolute size-0" aria-hidden>
        <filter id={id} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues={`${s[0]} ${h[0]}`} />
            <feFuncG type="table" tableValues={`${s[1]} ${h[1]}`} />
            <feFuncB type="table" tableValues={`${s[2]} ${h[2]}`} />
          </feComponentTransfer>
        </filter>
      </svg>
      <img
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        width={1200}
        height={750}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        style={{ filter: `url(#${id})` }}
        className={img}
        data-parallax={parallax || undefined}
      />
      {colorOnHover && (
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt=""
          width={1200}
          height={750}
          aria-hidden
          loading="lazy"
          decoding="async"
          className={cn(img, 'opacity-0 group-hover:opacity-100')}
          data-parallax={parallax || undefined}
        />
      )}
      <span className="grain-tile pointer-events-none absolute inset-0" aria-hidden />
    </div>
  )
}
