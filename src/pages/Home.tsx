import { Seo, faqLd } from '../components/Seo'
import { homeFaqs } from '../content/faq'
import { Hero } from '../scenes/home/Hero'
import { ProofNumbers } from '../scenes/home/ProofNumbers'
import { MarketplaceShelf } from '../scenes/home/MarketplaceShelf'
import { HowItWorks } from '../scenes/home/HowItWorks'
import { Builds } from '../scenes/home/Builds'
import { Founders } from '../scenes/home/Founders'
import { Campaigns } from '../scenes/home/Campaigns'
import { Testimonials } from '../scenes/home/Testimonials'
import { HomeFaq } from '../scenes/home/Close'
import '../scenes/home/home.css'

/**
 * Round 3 order (9 visible sections, no pin): offer + one CTA, proof (figures + clients), the problem + shipped work
 * (Builds), campaigns, the marketplace (+ the tools aisle), how, people (+ testimonials once confirmed), answers;
 * the footer is the one closing CTA.
 */
export function Component() {
  return (
    <>
      <Seo
        title="BlizAd | The growth marketplace for marketing, tech and tools"
        description="Hire BlizAd for Meta, Google and LinkedIn ads, SEO, GEO and AEO; commission websites, web apps and hosting; or use our tools. One marketplace, built for momentum."
        path="/"
        jsonLd={[faqLd(homeFaqs)]}
      />
      <Hero />
      <ProofNumbers />
      <Builds />
      <Campaigns />
      <MarketplaceShelf />
      <HowItWorks />
      <Founders />
      <Testimonials />
      <HomeFaq />
    </>
  )
}
