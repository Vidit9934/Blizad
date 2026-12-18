import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Faq } from '../components/Faq'
import type { PageCopy, ProseBlock } from '../content/pageCopy'
import { PageSection } from './PageHero'

const TOKEN = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g

/** Inline markup from src/content/pageCopy.ts: [text](url) and **bold**. Internal paths use the router. */
function Rich({ text }: { text: string }) {
  const nodes: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(TOKEN)) {
    const at = match.index ?? 0
    if (at > last) nodes.push(text.slice(last, at))
    if (match[3]) {
      nodes.push(<strong key={at}>{match[3]}</strong>)
    } else if (/^https?:/.test(match[2])) {
      nodes.push(
        <a key={at} href={match[2]} target="_blank" rel="noopener noreferrer">
          {match[1]}
        </a>,
      )
    } else {
      nodes.push(
        <Link key={at} to={match[2]}>
          {match[1]}
        </Link>,
      )
    }
    last = at + match[0].length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return <>{nodes}</>
}

function Blocks({ blocks }: { blocks: readonly ProseBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        if ('p' in block) return <p key={index}><Rich text={block.p} /></p>
        const List = 'ul' in block ? 'ul' : 'ol'
        const items = 'ul' in block ? block.ul : block.ol
        return (
          <List key={index} role="list" className={List === 'ol' ? 'prose__list prose__list--steps' : 'prose__list'}>
            {items.map((item) => (
              <li key={item}><Rich text={item} /></li>
            ))}
          </List>
        )
      })}
    </>
  )
}

/** Long-form body for a page (intro, H2 sections, FAQ). Everything is in the static HTML. */
export function PageProse({ copy }: { copy: PageCopy }) {
  return (
    <Fragment>
      {copy.intro.length > 0 && (
        <PageSection className="prose-intro">
          <div className="shell shell--wide prose prose--intro">
            <Blocks blocks={copy.intro} />
          </div>
        </PageSection>
      )}
      {copy.sections.map((section, index) => (
        <PageSection key={section.h2} labelledBy={`prose-${index}`}>
          <div className="shell shell--wide ruled">
            <h2 id={`prose-${index}`} className="ruled__label">
              {section.h2}
            </h2>
            <div className="prose">
              <Blocks blocks={section.blocks} />
            </div>
          </div>
        </PageSection>
      ))}
      <PageSection labelledBy="prose-faq">
        <div className="shell shell--wide ruled">
          <h2 id="prose-faq" className="ruled__label">
            {copy.faqTitle}
          </h2>
          <Faq items={[...copy.faqs]} />
        </div>
      </PageSection>
    </Fragment>
  )
}
