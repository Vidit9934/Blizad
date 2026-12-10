import { Seo, faqLd } from '../components/Seo'
import { homeFaqs } from '../content/faq'
import { Hero } from '../scenes/home/Hero'
import { ProofNumbers } from '../scenes/home/ProofNumbers'
import { MarketplaceShelf } from '../scenes/home/MarketplaceShelf'
import { ToolsSpotlight } from '../scenes/home/ToolsSpotlight'
import { Manifesto } from '../scenes/home/Manifesto'
import { HowItWorks } from '../scenes/home/HowItWorks'
import { WorldTint } from '../components/immersive/WorldTint'
import { Builds } from '../scenes/home/Builds'
import { Founders } from '../scenes/home/Founders'
import { Campaigns } from '../scenes/home/Campaigns'
import { Testimonials } from '../scenes/home/Testimonials'
import { HomeFaq } from '../scenes/home/Close'
import '../scenes/home/home.css'

/** v12 order: offer + one CTA, proof (figures + clients), the problem, shipped work, campaigns, choose, tools, how, people (+confirmed testimonials), answers; the footer is the one closing CTA. */
export function Component() {
  return (
    <>
      <Seo
        title="BlizAd | The growth marketplace for marketing, tech and tools"
        description="Hire BlizAd for Meta, Google and LinkedIn ads, SEO, GEO and AEO; commission websites, web apps and hosting; or use our tools. One marketplace, built for momentum."
        path="/"
        jsonLd={[faqLd(homeFaqs)]}
      />
      <WorldTint />
      <Hero />
      <ProofNumbers />
      <Manifesto />
      <Builds />
      <Campaigns />
      <MarketplaceShelf />
      <ToolsSpotlight />
      <HowItWorks />
      <Founders />
      <Testimonials />
      <HomeFaq />
    </>
  )
}
