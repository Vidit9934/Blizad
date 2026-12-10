import { Fragment } from 'react'

/**
 * Renders copy from src/content where `*asterisks*` mark the one accent phrase (gradient text, `.accent` in base.css).
 * One phrase per heading at most: that is the rule, this helper only renders it.
 */
export function AccentText({ text }: { text: string }) {
  return (
    <>
      {text.split('*').map((part, index) =>
        index % 2 === 1 ? (
          <span key={index} className="accent">
            {part}
          </span>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  )
}
