import { Faq } from '../../components/Faq'
import { homeFaqs } from '../../content/faq'
import './market.css'

export function HomeFaq() {
  return (
    <section data-storm="calm" className="faq2 container-x section-y" aria-labelledby="faq-title">
      <h2 id="faq-title" className="display">
        Questions, answered.
      </h2>
      <div className="faq2__list">
        <Faq items={homeFaqs} />
      </div>
    </section>
  )
}
