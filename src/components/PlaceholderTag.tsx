import './placeholder-tag.css'

/** Review marker for anything not yet confirmed by the owners. Dev-only unless `visitorFacing`; `check-claims.mjs` still lists every unconfirmed claim on build. */
export function PlaceholderTag({
  confirmed = false,
  label = 'Placeholder',
  visitorFacing = false,
}: {
  confirmed?: boolean
  label?: string
  /** True only for honest labels visitors should see (e.g. "Sample ads"); internal review markers stay dev-only. */
  visitorFacing?: boolean
}) {
  if (confirmed) return null
  if (!visitorFacing && !import.meta.env.DEV) return null
  return (
    <span className={visitorFacing ? 'placeholder-tag placeholder-tag--public' : 'placeholder-tag'} title="Awaiting owner confirmation before launch">
      {label}
    </span>
  )
}
