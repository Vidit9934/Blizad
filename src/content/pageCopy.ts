/** Long-form copy for the pages rewritten in the December 2026 SEO content pass.
 * Components render this; claims that are not yet verified are listed in `pageCopyClaims`
 * (picked up by scripts/check-claims.mjs). Inline markup: [text](url) and **bold** only. */
import type { Claim } from './site'
import type { ServiceFaq } from './services'

export type ProseBlock = { p: string } | { ul: string[] } | { ol: string[] }
export interface ProseSection {
  h2: string
  blocks: ProseBlock[]
}
export interface PageCopy {
  /** Title without the " | BlizAd" suffix (Seo adds it). */
  seoTitle: string
  description: string
  h1: string
  /** The line under the H1: the keyword sentence, at most 14 words. */
  line: string
  intro: ProseBlock[]
  sections: ProseSection[]
  faqTitle: string
  faqs: ServiceFaq[]
}

export type PageCopyKey = 'tech' | 'tools' | 'website-builder' | 'marketing' | 'work' | 'services'

export const pageCopy: Record<PageCopyKey, PageCopy> = {
  "tech": {
    "seoTitle": "Website and app development company in Raipur",
    "description": "BlizAd is a website and app development company in Raipur. Custom websites, web apps, marketplaces and hosting from the team behind TuneFry.",
    "h1": "Website and app development company built to production standard",
    "line": "Website and app development company in Raipur, from the engineers behind TuneFry.",
    "intro": [
      {
        "p": "BlizAd is a website and app development company in Raipur. We build custom websites, web apps and marketplaces, then host and look after them once they are live."
      },
      {
        "p": "Vidit Vaibhav, our co-founder and CTO, led the build of TuneFry, an Indian music distribution platform that has served more than 5,000 artists. We use the same approach for every client: design, front end, back end and hosting from one team."
      }
    ],
    "sections": [
      {
        "h2": "What a website and app development company should deliver",
        "blocks": [
          {
            "p": "A site is judged on how it works, not how it looks. It has to be found on Google, handle the traffic you expect, and help a visitor buy or enquire. These are the four things we build and run:"
          },
          {
            "ul": [
              "**Websites.** Custom-coded, with clean URLs and server-side rendering for search. See [website development](/services/web-development).",
              "**Web apps and marketplaces.** Accounts, payments, dashboards and workflows, sized to your user base.",
              "**Hosting.** Set up, monitored and kept secure. See [managed hosting](/services/hosting).",
              "**Website care.** Updates, speed and fixes after launch. See [website management](/services/website-management)."
            ]
          }
        ]
      },
      {
        "h2": "What we have built: TuneFry and SCDM Accelerator",
        "blocks": [
          {
            "p": "As a website and app development company, our recent work includes two platforms with thousands of users."
          },
          {
            "ul": [
              "**TuneFry** is an Indian music distribution platform founded by Sourav Yadav, our founder and CEO. It was built to give Indian artists world-level distribution at a low cost, and Vidit led its development.",
              "**SCDM Accelerator** is a hackathon platform for professionals, not students. We designed, built and hosted it in 25 to 30 days for a base of about 10,000 users. The deadline was tight and we worked to daily goals. We hit version-control trouble when branches diverged, merged them in time, and the customers were happy."
            ]
          },
          {
            "p": "You can see both on our [work page](/work)."
          }
        ]
      },
      {
        "h2": "How we plan a web development project",
        "blocks": [
          {
            "p": "A website and app development project starts, for us, with one question: how many users do you expect? The answer changes the build."
          },
          {
            "ul": [
              "**Around 10,000 users:** in our experience that is roughly 50 to 60 requests per second, which a small server can handle.",
              "**1 lakh users or more:** the load climbs, deployment gets more complex, and our team stays involved on your server and application.",
              "**Timeline:** most projects take three to four months. Some clients start with a basic set of features in one to two months and keep building after that."
            ]
          },
          {
            "p": "We scope design, front end and back end separately, so you can see where the time goes."
          }
        ]
      },
      {
        "h2": "Why we don't compete on the lowest quote",
        "blocks": [
          {
            "p": "A good website and app development company does not win on the lowest quote. Many agencies that sell very low prices lean on AI with no developer reviewing the result, and nobody checking security. One client came to us after another developer, who did not understand the site he had built, quoted them a very high price for hosting. We built them a proper site and now host it."
          },
          {
            "p": "Vidit also made his own mistake early on. His first React sites shipped without server-side rendering, SEO or proper URL slugs, because he had not yet thought about how customers would find them. Every site we build now has all three from the start, and this one is pre-rendered the same way."
          },
          {
            "p": "If you only need a simple page and have almost no budget, a site builder may be enough. Our [Website Builder](/website-builder) is for that case."
          }
        ]
      },
      {
        "h2": "A website and app development company in Raipur with a marketing partner",
        "blocks": [
          {
            "p": "Web development in Raipur has room to grow, because in our view many local businesses are not yet using their online potential. Vidit has lived in Hyderabad and spent time in Delhi. Sourav is from Chhattisgarh and has local connections, and his earlier business was Delhi-based."
          },
          {
            "p": "Between us we cover both sides. Sourav runs marketing: ads, SEO, AEO and GEO. Vidit runs engineering. When a client comes to us, we build the product and then help bring in customers, so you deal with one team. [Start a project](/contact) or look at our [marketing services](/marketing)."
          }
        ]
      }
    ],
    "faqTitle": "Frequently asked questions",
    "faqs": [
      {
        "q": "How long does it take to build a website or web app?",
        "a": "Most of our projects take three to four months. If you want to launch sooner, we can ship a basic set of features in one to two months and keep developing from there."
      },
      {
        "q": "What decides the cost of a custom website or app?",
        "a": "Features, the number of users you expect, hosting and the timeline. The lowest quote often leaves out security, SEO and hosting care, which cost more to fix later. We scope your project before quoting."
      },
      {
        "q": "Do I own the code?",
        "a": "Yes. The repository and accounts are yours on final payment."
      },
      {
        "q": "Can you host and maintain the site after launch?",
        "a": "Yes. We run hosting and website management after launch, so the same team that built it keeps it fast and secure."
      },
      {
        "q": "Can you also help me get customers once it is live?",
        "a": "Yes. Our marketing side covers Google, Meta and LinkedIn ads, SEO, AEO and GEO. See marketing."
      }
    ]
  },
  "tools": {
    "seoTitle": "Online business growth tools: Builder and Audit",
    "description": "Online business growth tools from BlizAd: an AI Website Builder to preview your site, and a personal Growth Audit that shows what to fix first.",
    "h1": "Online business growth tools you can use today",
    "line": "Online business growth tools from BlizAd: a Website Builder and a free Growth Audit.",
    "intro": [
      {
        "p": "Online business growth tools from BlizAd: a Website Builder that turns one idea into a designed site, and a Growth Audit where our team reviews your website and tells you what to fix. Both come from the same team that builds and markets client sites."
      }
    ],
    "sections": [
      {
        "h2": "Website Builder: an online growth tool for seeing your site first",
        "blocks": [
          {
            "p": "The Website Builder is the quickest of our online business growth tools to try. You describe your business or idea, and it builds a site that already looks designed."
          },
          {
            "ul": [
              "**One idea in, a styled site out.** The designs follow a particular aesthetic, so the result looks good without you choosing fonts or layouts.",
              "**AI-written copy and eight design styles.** The result is a preview you can look at; it can't be edited yet.",
              "**Three generations per visitor.** It is limited so everyone gets a turn.",
              "**A preview, not our full range.** We built it so you can get a glimpse of what our team can do. It shows around 4 to 5% of our team's capabilities."
            ]
          },
          {
            "p": "It is in beta. [Open the Website Builder](/website-builder)."
          }
        ]
      },
      {
        "h2": "Growth Audit: a personal review of your site",
        "blocks": [
          {
            "p": "The Growth Audit is the growth tool for finding out what is holding your website back. The audit is free. You submit your site, and we audit it ourselves with our own tools, then reply within two to three days."
          },
          {
            "ul": [
              "**Speed and SEO check:** how fast the site loads and how easily search engines can read it.",
              "**Tracking check:** whether you can see where your visitors and leads come from.",
              "**Prioritised fixes:** what to do first, so you are not left with a long list."
            ]
          },
          {
            "p": "It is a review by a person, not an instant automated score. [Ask for a Growth Audit](/contact?type=audit)."
          }
        ]
      },
      {
        "h2": "Why we built these business growth tools",
        "blocks": [
          {
            "p": "We built these tools because many small businesses buy the lowest-priced marketing and get little for it. In our experience, some of those teams use bots to inflate numbers, or use AI to produce content without any technical work behind it."
          },
          {
            "p": "Vidit is an engineer who has worked on products for Google and Thomson Reuters, and he designs systems for a living. His partner Sourav Yadav, our CEO, has been doing marketing for years and has worked with T-Series and Z Music as clients. You can see how we work together on the [about page](/about)."
          }
        ]
      },
      {
        "h2": "When online growth tools are not enough",
        "blocks": [
          {
            "p": "Our tools are a starting point. If you need a custom website, a web app or a marketplace, our team builds those as a [website and app development company](/tech). If you want ads, SEO or social media run for you, see our [marketing services](/marketing)."
          }
        ]
      },
      {
        "h2": "Pricing",
        "blocks": [
          {
            "p": "The Growth Audit is free, and the Website Builder is free for now. Pricing for our services depends on what you need, so we quote after a short conversation. [Contact us](/contact) and tell us what you want to build or fix."
          }
        ]
      }
    ],
    "faqTitle": "Frequently asked questions",
    "faqs": [
      {
        "q": "How many websites can I generate with the Website Builder?",
        "a": "You get three generations per visitor. The Website Builder is in beta, so the limit may change."
      },
      {
        "q": "Is the Growth Audit free?",
        "a": "Yes, the Growth Audit is free. Submit your website and we reply with what to improve."
      },
      {
        "q": "How long does the Growth Audit take?",
        "a": "We reply within two to three days. A person on our team reviews your site, and we use our own tools for the checks."
      },
      {
        "q": "Is the Growth Audit automated?",
        "a": "No. Our team audits your site and sends back what to improve. We use tools to run the checks, but a person reads and prioritises the results."
      },
      {
        "q": "Can I use the Website Builder instead of hiring a developer?",
        "a": "It is a good way to see a design for your business. If you need accounts, payments or a large audience, you will need a custom build, and we can do that."
      },
      {
        "q": "How much do your services cost?",
        "a": "The Growth Audit is free. The Website Builder is free for now. For our services, we quote on request because it depends on your project. Contact us with what you need."
      }
    ]
  },
  "website-builder": {
    "seoTitle": "AI website builder: preview your site design",
    "description": "Try the BlizAd AI website builder: describe your business and see a clean landing page design in your browser. A preview from our development team.",
    "h1": "AI website builder that designs your landing page",
    "line": "Our AI website builder turns a few lines into a landing page design.",
    "intro": [
      {
        "p": "The BlizAd AI website builder turns a few lines about your business into a landing page design you can look at straight away. It is a design preview, made to show what our team can do before you hire us."
      }
    ],
    "sections": [
      {
        "h2": "How the AI website builder works",
        "blocks": [
          {
            "p": "Our AI website builder follows a short process, and you only need to type once."
          },
          {
            "ol": [
              "**Tell it your goal.** Describe your business or your idea in a few lines.",
              "**It designs the page.** Vidit Vaibhav, our CTO, trained it on examples we chose: how a header, footer and navigation bar should look, and which colour combinations work together.",
              "**You see the preview.** The design appears in your browser.",
              "**Try again if you want.** You get three generations per visitor."
            ]
          },
          {
            "p": "The Website Builder is in beta, and it is free for now."
          }
        ]
      },
      {
        "h2": "What you get from the AI website builder",
        "blocks": [
          {
            "p": "Our AI website builder gives you a design preview of one landing page, so you can see how your website could look."
          },
          {
            "ul": [
              "**Preview only.** It is not a finished website. You can't download it or take a screenshot of it (screenshots are disabled on the page), and it can't be edited yet. Editing is something we plan to add.",
              "**One page.** It designs a landing page, the way a web designer would. It does not make multi-page sites.",
              "**English only.** It can't produce Hindi yet.",
              "**The build comes from us.** To turn a design into a real, working site with a back end, [contact us](/contact). That is custom development by our team, not something the builder does."
            ]
          }
        ]
      },
      {
        "h2": "How our AI website builder differs from an AI chatbot",
        "blocks": [
          {
            "p": "An AI chatbot can also generate a website, but in Vidit's experience the result often contains invented details and looks AI-made. It tends to be untidy, and does not look like someone who understands development built it."
          },
          {
            "p": "We took a different approach. Instead of leaving the design to chance, we gave the builder examples of good layouts and colour use. The pages it makes are meant to look clean and considered from the first generation."
          }
        ]
      },
      {
        "h2": "What happened when a business owner tried it",
        "blocks": [
          {
            "p": "We showed the builder to a business owner who already had a website with a design they were not happy with. We asked them to describe their business, and the builder generated a new design."
          },
          {
            "p": "They were impressed by how good it looked, and booked a call with us straight away. Their new website is now in development with our team."
          }
        ]
      },
      {
        "h2": "When to use the AI website builder, and when not to",
        "blocks": [
          {
            "p": "Use our AI website builder when you want to see a design direction for your business quickly, or you are deciding whether to redo an existing site."
          },
          {
            "p": "Don't rely on it if you need a site with several pages, Hindi content, or something visitors can use, such as sign-ups or payments. For those, you need a custom build. We are a [website and app development company](/tech) in Raipur, and we also run [web development](/services/web-development) projects."
          },
          {
            "p": "The builder shows only a small part of what our team does. It is one of our [growth tools](/tools)."
          }
        ]
      }
    ],
    "faqTitle": "Frequently asked questions",
    "faqs": [
      {
        "q": "Can I edit the website the AI website builder makes?",
        "a": "Not yet. The result is a preview, and editing is something we plan to add later."
      },
      {
        "q": "Can I download, screenshot or publish the site?",
        "a": "No. The Website Builder shows a design preview only, and screenshots are disabled, so there is nothing to download or publish. To get a live site, contact us and we will build it."
      },
      {
        "q": "Is the AI website builder free?",
        "a": "Yes, it is free for now. The Website Builder is in beta, so that may change."
      },
      {
        "q": "How many designs can I generate?",
        "a": "Three per visitor."
      },
      {
        "q": "Does it work in Hindi?",
        "a": "No. It can't generate Hindi yet, and it makes a single landing page only."
      },
      {
        "q": "How do I turn the design into a real website?",
        "a": "Contact us. Our team builds the front end, the back end and the hosting for you."
      }
    ]
  },
  "marketing": {
    "seoTitle": "Digital marketing services: ads, SEO and AI search",
    "description": "BlizAd digital marketing services: Meta, Google and LinkedIn ads, social media, SEO, GEO and AEO. Real results from a team that also builds your site.",
    "h1": "Digital marketing services that bring real buyers",
    "line": "Digital marketing services from one team that also builds your site.",
    "intro": [
      {
        "p": "BlizAd digital marketing services cover ads, social media and search, run by one team that also builds your website. We measure results in real actions, such as downloads and leads, not in traffic numbers."
      }
    ],
    "sections": [
      {
        "h2": "Our digital marketing services",
        "blocks": [
          {
            "p": "Our digital marketing services start from the goal you want, then pick the channels that fit it:"
          },
          {
            "ul": [
              "**Ads:** [Meta Ads and lead generation](/services/meta-ads-lead-generation), [Google Ads](/services/google-ads) and [LinkedIn Ads](/services/linkedin-ads).",
              "**Social and creators:** [social media marketing](/services/social-media-marketing) and [influencer marketing](/services/influencer-marketing).",
              "**Search:** [SEO, GEO and AEO](/services/seo-geo-aeo) and [Google Business Profile](/services/google-business-profile).",
              "**Everything tied to results:** [performance marketing](/services/performance-marketing) across apps and websites."
            ]
          }
        ]
      },
      {
        "h2": "How our digital marketing services start",
        "blocks": [
          {
            "p": "Every marketing project begins with an audit of what you already have and what is missing. After that, we talk about your budget."
          },
          {
            "ol": [
              "**Audit.** We look at your site, app and current marketing, and say what is needed.",
              "**Budget.** We tell you what we can do within it, and what you can expect to get.",
              "**Plan.** We match the services to your budget, so you spend on what fits and not on everything."
            ]
          }
        ]
      },
      {
        "h2": "A result: about 50,000 downloads in two months",
        "blocks": [
          {
            "p": "One of our clients wanted more app downloads. Sourav Yadav, our CEO, ran the marketing, and the app reached around 50,000 downloads in about two months. We count it as one of our bigger results."
          },
          {
            "p": "Sourav has mostly worked in music marketing, and has worked with T-Series and Z Music as clients. Between the two of us, we have also run performance marketing for several apps and websites, and SEO for a number of businesses."
          }
        ]
      },
      {
        "h2": "Digital marketing that is real, not bot traffic",
        "blocks": [
          {
            "p": "Digital marketing services are only worth paying for if the numbers are real. Some marketing teams use bots, so a campaign looks like it is getting traffic or downloads when most of it is fake."
          },
          {
            "p": "Downloads from bots mean nothing, because bots don't buy anything. We run performance marketing, where the results are real people taking real actions."
          }
        ]
      },
      {
        "h2": "SEO, GEO and AEO: being found in AI answers",
        "blocks": [
          {
            "p": "SEO is how your site shows up on Google. GEO and AEO are how your site, app or business gets quoted in answers from AI tools such as ChatGPT, Claude, Gemini and Google's AI Overviews. Both of us oversee this work."
          },
          {
            "p": "In our view, more people are turning to AI tools for answers, so being cited there matters alongside ranking on Google. Here is what the companies behind these tools say about how sites appear:"
          },
          {
            "ul": [
              "**Google AI Overviews:** [Google says](https://developers.google.com/search/docs/appearance/ai-features) these features are built on its core Search ranking and quality systems, and link to the pages that support an answer. A page must be indexed and eligible to show with a snippet. Google says no special files or structured data are required, and calls optimising for them still SEO.",
              "**ChatGPT:** [OpenAI says](https://developers.openai.com/api/docs/bots) its OAI-SearchBot crawler is used to surface websites in ChatGPT's search features, and a site that blocks it won't appear in ChatGPT search answers.",
              "**Claude:** [Anthropic says](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) its Claude-SearchBot crawls to improve search results, and blocking it may reduce a site's visibility in them."
            ]
          },
          {
            "p": "So the basics are the same for every one of them: a fast, crawlable site with clear, helpful content that these crawlers are allowed to read. Our [SEO, GEO and AEO service](/services/seo-geo-aeo) covers Google and AI tools together."
          }
        ]
      },
      {
        "h2": "One team for marketing and your website",
        "blocks": [
          {
            "p": "Our marketing team and our engineers work together. Sourav leads marketing, and Vidit Vaibhav, our CTO, leads engineering. If your marketing needs a faster site, a new landing page or a web app, we build it as a [website and app development company](/tech). If you only want to try a design first, use our [Website Builder](/website-builder)."
          },
          {
            "p": "[Start a project](/contact) or ask for a free [Growth Audit](/tools)."
          }
        ]
      }
    ],
    "faqTitle": "Frequently asked questions",
    "faqs": [
      {
        "q": "What do your digital marketing services include?",
        "a": "Ads on Meta, Google and LinkedIn, social media, influencer marketing, SEO, GEO and AEO, Google Business Profile and performance marketing. We choose the mix for your goal and budget."
      },
      {
        "q": "How do you decide what my marketing will cost?",
        "a": "We start with an audit, then discuss your budget. Within it, we tell you what we can do and what you can expect to get."
      },
      {
        "q": "What are GEO and AEO?",
        "a": "They are about getting AI tools such as ChatGPT, Claude, Gemini and Google's AI Overviews to quote your site, app or business in their answers, in the way SEO does for Google results. Google says optimising for its AI features is still SEO."
      },
      {
        "q": "How do I know the results are real?",
        "a": "We run performance marketing, where results are measured in real actions such as downloads and leads, not in traffic that bots can produce."
      },
      {
        "q": "Can you also build my website or app?",
        "a": "Yes. Our team builds websites, web apps and marketplaces, and hosts them. See our tech services."
      }
    ]
  },
  "work": {
    "seoTitle": "Website and app development portfolio",
    "description": "Our website and app development portfolio: TuneFry, SCDM Accelerator and My Life Choices, three live products built end to end by BlizAd.",
    "h1": "Website and app development portfolio: live products, built end to end",
    "line": "Website and app development portfolio: three live products with real users.",
    "intro": [
      {
        "p": "This website and app development portfolio shows three live products built by BlizAd: a music distribution platform, a hackathon platform and a services and shop site. Vidit Vaibhav, our CTO, and his team worked on all three, and each one has real users."
      }
    ],
    "sections": [
      {
        "h2": "TuneFry: a music distribution platform",
        "blocks": [
          {
            "p": "TuneFry is the music distribution project in our website and app development portfolio. It is an Indian music distribution platform founded by Sourav Yadav, our CEO, and it has served more than 5,000 artists."
          },
          {
            "ul": [
              "**Release pipeline:** audio, artwork and metadata go out to 100+ stores.",
              "**Artist dashboard** with streams and revenue analytics.",
              "**Subscription plans, payments and royalty withdrawals.**",
              "**Artist services, referrals and editorial content.**"
            ]
          },
          {
            "p": "Visit [TuneFry](https://www.tunefry.com/home)."
          }
        ]
      },
      {
        "h2": "SCDM Accelerator: a hackathon platform for professionals",
        "blocks": [
          {
            "p": "SCDM Accelerator is the hackathon project in our website and app development portfolio. It is a platform where industry and academia submit, evaluate and pitch ideas for clinical data innovation. We designed, built and hosted it in 25 to 30 days for a base of about 10,000 users, all of them professionals."
          },
          {
            "ul": [
              "**Idea submission** with accounts and deadlines.",
              "**A multi-stage journey:** evaluation, pitch day, proof of concept and awards.",
              "**Innovation themes and an FAQ** for a global professional audience.",
              "**Live countdowns and a programme timeline.**"
            ]
          },
          {
            "p": "Visit [SCDM Accelerator](https://scdm-accelerator.org/)."
          }
        ]
      },
      {
        "h2": "My Life Choices: a services and shop site",
        "blocks": [
          {
            "p": "My Life Choices shows what website and app development looks like for a single practitioner. It is a full site for a client based in Singapore, where visitors can view the services he offers and book or buy them in one place."
          },
          {
            "ul": [
              "**A personalised numerology experience** from a birthdate.",
              "**Session booking** for consultations and retreats.",
              "**A books store** with cart and accounts.",
              "**Service pages with client stories.**"
            ]
          },
          {
            "p": "Visit [My Life Choices](https://www.my-lifechoices.com/)."
          }
        ]
      },
      {
        "h2": "The tech behind our web development portfolio",
        "blocks": [
          {
            "p": "Our website and app development portfolio shares one usual stack: it is React.js on the front end, Python on the back end, Supabase for data and accounts, and Azure for hosting. We choose the setup by how many users you expect, because the right server for 10,000 users is not the right one for a lakh."
          },
          {
            "p": "If you want us to run it after launch, see our [hosting](/services/hosting) service."
          }
        ]
      },
      {
        "h2": "Which project should you look at first?",
        "blocks": [
          {
            "p": "Any project in our website and app development portfolio is a fair place to start. Vidit has worked on all of them equally, and we think they are equally good. Pick the one closest to what you want to build: a platform with payments and dashboards, a time-boxed event platform, or a service and shop site."
          },
          {
            "p": "Want something similar? Read about our [website and app development company](/tech), look at [web development](/services/web-development), or [start a project](/contact)."
          }
        ]
      }
    ],
    "faqTitle": "Frequently asked questions",
    "faqs": [
      {
        "q": "What technologies do you use?",
        "a": "Our usual stack is React.js for the front end, Python for the back end, Supabase and Azure hosting. We choose the setup by your user base."
      },
      {
        "q": "Can I see live examples of your work?",
        "a": "Yes. TuneFry, SCDM Accelerator and My Life Choices are all live, and you can open each one from this page."
      },
      {
        "q": "How long does a project like these take?",
        "a": "Most of our projects take three to four months. SCDM Accelerator was built in 25 to 30 days under a tight deadline."
      },
      {
        "q": "Do you build sites with payments, bookings and accounts?",
        "a": "Yes. TuneFry has subscriptions, payments and royalty withdrawals, and My Life Choices has bookings and a books store with accounts."
      },
      {
        "q": "Who worked on these projects?",
        "a": "Vidit Vaibhav, our CTO, and his team. Sourav Yadav, our CEO, founded TuneFry."
      }
    ]
  },
  "services": {
    "seoTitle": "Digital marketing and web development services",
    "description": "Digital marketing and web development services from BlizAd: ads, SEO, GEO, AEO, websites, web apps and hosting, planned as one system by one team.",
    "h1": "Digital marketing and web development services, planned as one system",
    "line": "Digital marketing and web development services, planned as one system by one team.",
    "intro": [
      {
        "p": "Digital marketing and web development services from BlizAd, run by one team: ads, search and social to bring buyers, and websites, web apps and hosting to turn them into customers. You deal with the same people from the first call to the live site."
      }
    ],
    "sections": [
      {
        "h2": "The digital marketing and web development services we offer",
        "blocks": [
          {
            "p": "Our services fall into two groups, and they are built to work together."
          },
          {
            "p": "**Grow (digital marketing)**"
          },
          {
            "ul": [
              "[Performance marketing](/services/performance-marketing)",
              "[Meta Ads and lead generation](/services/meta-ads-lead-generation), [Google Ads](/services/google-ads) and [LinkedIn Ads](/services/linkedin-ads)",
              "[Social media marketing](/services/social-media-marketing) and [influencer marketing](/services/influencer-marketing)",
              "[SEO, GEO and AEO](/services/seo-geo-aeo) and [Google Business Profile](/services/google-business-profile)"
            ]
          },
          {
            "p": "**Build (web development)**"
          },
          {
            "ul": [
              "[Full-stack web development](/services/web-development): websites, web apps and marketplaces",
              "[Website management and optimisation](/services/website-management)",
              "[Managed hosting](/services/hosting)"
            ]
          },
          {
            "p": "Read more about each side on our [marketing](/marketing) and [tech](/tech) pages."
          }
        ]
      },
      {
        "h2": "Why digital marketing and web development work better in one team",
        "blocks": [
          {
            "p": "Our team built the whole of TuneFry, an Indian music distribution platform, and Sourav Yadav, our CEO, runs its marketing. SEO work on TuneFry has been going on for some time, and its traffic keeps growing, at about 10,000 a month today."
          },
          {
            "p": "That is the case for one team. The people who build your site know how it will be found, and the people who market it know what the site can do. Nothing gets lost between an agency and a developer."
          }
        ]
      },
      {
        "h2": "How to start with our web development and marketing services",
        "blocks": [
          {
            "p": "The simplest way to start is a call. Our team answers calls and passes you to the founders, who talk through what you need."
          },
          {
            "ul": [
              "**Call or message us:** tell us what you want to build or fix on our [contact page](/contact).",
              "**Get a free Growth Audit:** we review your site and reply with what to improve. Ask for it from our [tools page](/tools).",
              "**See a design first:** try the free [Website Builder](/website-builder) to preview how your site could look."
            ]
          },
          {
            "p": "For marketing, we begin with an audit and then your budget. For builds, most projects take three to four months, and we can launch a smaller version in one to two months and keep developing."
          }
        ]
      },
      {
        "h2": "You own what we build",
        "blocks": [
          {
            "p": "Whether it is a website, a web app or a marketing account, everything we set up for you belongs to you. The repository and accounts are yours on final payment."
          }
        ]
      },
      {
        "h2": "Who runs our digital marketing and web development services",
        "blocks": [
          {
            "p": "Vidit Vaibhav, our co-founder and CTO, is a full-stack engineer who has worked on products for Google and Thomson Reuters, and he leads our development. Sourav Yadav, our founder and CEO, has years of marketing work behind him and has worked with T-Series and Z Music as clients. We are based in Raipur, and we take on a limited number of projects at a time."
          }
        ]
      }
    ],
    "faqTitle": "Frequently asked questions",
    "faqs": [
      {
        "q": "Do I need both marketing and web development?",
        "a": "No. You can hire us for either. When you want both, we plan them together so the site and the campaigns fit."
      },
      {
        "q": "Who owns the code and the accounts?",
        "a": "You do. Everything we build or set up for you belongs to you, and the repository and accounts are yours on final payment."
      },
      {
        "q": "How do I start?",
        "a": "Call or message us through the contact page, or ask for a free Growth Audit. Our team answers and passes you to the founders."
      },
      {
        "q": "Is the Growth Audit free?",
        "a": "Yes. You submit your website, our team reviews it, and we reply within two to three days."
      },
      {
        "q": "Do you also host and look after the site?",
        "a": "Yes. We run hosting and website management after launch."
      }
    ]
  }
}

/** Figures from the founders that are not yet backed by a document. Listed on every build by check-claims. */
export const pageCopyClaims: Claim<string>[] = [
  { value: 'TuneFry has served more than 5,000 artists', confirmed: false },
  { value: 'TuneFry SEO traffic is about 10,000 a month (visits or users?)', confirmed: false },
  { value: 'TuneFry was founded by Sourav Yadav', confirmed: false },
  { value: 'SCDM Accelerator: about 10,000 professional users, built in 25 to 30 days', confirmed: false },
  { value: 'A client app reached about 50,000 downloads in about two months (client to be named or kept anonymous)', confirmed: false },
  { value: 'Sourav Yadav worked with T-Series and Z Music as clients', confirmed: false },
  { value: 'TuneFry delivers to 100+ stores', confirmed: false },
  { value: 'Usual stack: React.js, Python, Supabase, Azure hosting', confirmed: false },
]
