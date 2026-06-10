import { Link } from 'react-router-dom'
import FaqItem from '../components/FaqItem'
import PortfolioCard from '../components/PortfolioCard'
import SectionHeading from '../components/SectionHeading'
import usePageTitle from '../hooks/usePageTitle'

const smartMatchSteps = [
  {
    title: 'Tell us what you need',
    description:
      'Share your shoot type, budget, location, date, time, and preferred style.',
  },
  {
    title: 'Get matched or browse manually',
    description:
      'Use Smart Match for recommendations or explore photographers by category, budget, and location.',
  },
  {
    title: 'Compare creators',
    description:
      'View portfolios, pricing, ratings, specialties, availability, and location in one place.',
  },
  {
    title: 'Message or save',
    description:
      'Message photographers, save favourites, or send your request to selected creators.',
  },
]

const chooseYourPathCards = [
  {
    title: 'I need a photographer',
    description: 'Use Smart Match, browse photographers, or post a job request.',
    buttonLabel: 'Start Smart Match',
    to: '/book',
  },
  {
    title: 'I am a photographer',
    description: 'Create a profile, showcase your portfolio, and receive client requests.',
    href: 'mailto:hello@photomatch.com?subject=Join%20PhotoMatch%20as%20a%20Creator',
    buttonLabel: 'Join as a Creator',
  },
]

const marketplaceCategories = [
  {
    name: 'Wedding',
    description: 'Compare wedding photographers for ceremonies, receptions, and couple portraits.',
    image:
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'ROM',
    description: 'Find creators for registration sessions, family coverage, and elegant city portraits.',
    image:
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Portrait',
    description: 'Browse portrait photographers for personal branding, lifestyle, and solo sessions.',
    image:
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Birthday',
    description: 'Discover photographers for birthdays, family celebrations, and milestone moments.',
    image:
      'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Corporate Event',
    description: 'Compare event photographers for conferences, launches, and business gatherings.',
    image:
      'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Graduation',
    description: 'Find photographers for graduation shoots, family groups, and campus portraits.',
    image:
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Product',
    description: 'Explore creators for product campaigns, e-commerce shots, and launch visuals.',
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Food',
    description: 'Compare photographers for menus, cafes, restaurants, and social-first food content.',
    image:
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Real Estate',
    description: 'Find creators for property listings, interiors, hospitality spaces, and lifestyle staging.',
    image:
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
  },
]

const platformBenefits = [
  {
    title: 'Smart recommendations',
    description: 'Get top photographer matches based on your shoot details.',
  },
  {
    title: 'Easy comparison',
    description: 'Compare portfolio style, pricing, ratings, location, and availability.',
  },
  {
    title: 'Job request listings',
    description: 'Post your photography request so available photographers can respond.',
  },
]

const budgetFilters = [
  {
    title: 'Under S$500',
    description: 'Explore affordable photographers for short sessions, portraits, and simple event coverage.',
  },
  {
    title: 'S$500 - S$1,500',
    description: 'Compare popular mid-range creators for birthdays, ROMs, portraits, and branded shoots.',
  },
  {
    title: 'S$1,500 - S$3,000',
    description: 'Find experienced photographers for weddings, events, and larger commercial work.',
  },
  {
    title: 'S$3,000+',
    description: 'Browse premium creators for full-day coverage, campaigns, and destination assignments.',
  },
]

const testimonials = [
  {
    quote: 'PhotoMatch helped us compare photographers without messaging ten people one by one.',
    name: 'Client using Smart Match',
  },
  {
    quote: 'We posted our shoot request and quickly found creators within our budget.',
    name: 'Event client',
  },
  {
    quote: 'The Smart Match flow made it easier to find photographers who actually fit our event.',
    name: 'Birthday event client',
  },
]

const faqs = [
  {
    question: 'How does Smart Match work?',
    answer:
      'Smart Match asks about your shoot type, budget, location, date, time, style, and deliverables, then recommends creators who fit those details best.',
  },
  {
    question: 'Can I browse photographers without using Smart Match?',
    answer:
      'Yes. You can browse photographers manually, compare profiles, and contact creators directly without going through the Smart Match flow.',
  },
  {
    question: 'Can photographers respond to my job request?',
    answer:
      'Yes. If you post a job request, photographers can review the brief and respond if they are available and suitable for the shoot.',
  },
  {
    question: 'Do I need to pay online to confirm?',
    answer:
      'No. This version of PhotoMatch focuses on discovery, matching, and messaging. Online payment is not included yet.',
  },
  {
    question: 'Is PhotoMatch the photographer or the marketplace?',
    answer:
      'PhotoMatch is a marketplace that helps clients discover, compare, and contact photographers. The photographers provide the actual photography services.',
  },
]

function HomePage() {
  usePageTitle('PhotoMatch')

  return (
    <div>
      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.4em] text-gold">
            Photography marketplace and Smart Match platform
          </p>
          <h1 className="mt-6 max-w-4xl font-display text-6xl leading-none text-ink sm:text-7xl">
            Find and compare photographers for your shoot in one place.
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-soft-ink">
            Use Smart Match to get recommended photographers based on your shoot type, budget,
            location, date, time, and style — or browse creators manually.
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link
              to="/book"
              className="rounded-full bg-olive px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#46523f]"
            >
              Start Smart Match
            </Link>
            <Link
              to="/photographers"
              className="rounded-full border border-[color:var(--color-stroke)] bg-white/70 px-6 py-3 text-center text-sm font-semibold text-ink transition hover:bg-white"
            >
              Browse Photographers
            </Link>
          </div>
        </div>

        <div className="mt-10 overflow-hidden rounded-[2.6rem] border border-[color:var(--color-stroke)] bg-white/82 shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
          <img
            src="/photomatch-hero.png"
            alt="PhotoMatch marketplace hero preview"
            className="h-full max-h-[42rem] w-full object-cover"
          />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {['Smart Match', 'Browse photographers', 'Post a job request', 'Compare creators'].map((item) => (
            <div
              key={item}
              className="rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-white/72 px-5 py-5 shadow-[0_16px_40px_rgba(73,56,37,0.06)]"
            >
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-olive">{item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <SectionHeading
          eyebrow="How PhotoMatch Works"
          title="How PhotoMatch helps you find the right creator."
          description="Answer a few guided questions and PhotoMatch will recommend the top 5 photographers best suited for your shoot, budget, location, and schedule."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {smartMatchSteps.map((step, index) => (
            <article
              key={step.title}
              className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/72 p-7 shadow-[0_20px_60px_rgba(73,56,37,0.08)]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-sand text-sm font-semibold text-olive">
                0{index + 1}
              </div>
              <h3 className="mt-6 font-display text-3xl leading-none text-ink">{step.title}</h3>
              <p className="mt-4 text-sm leading-7 text-soft-ink">{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <SectionHeading
          eyebrow="Choose Your Path"
          title="Use PhotoMatch your way."
          description="Move through the platform based on what you need right now, whether you are hiring a creator or joining the marketplace."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {chooseYourPathCards.map((card) => (
            <article
              key={card.title}
              className="rounded-[2.2rem] border border-[color:var(--color-stroke)] bg-white/74 p-8 shadow-[0_20px_60px_rgba(73,56,37,0.08)]"
            >
              <h3 className="font-display text-4xl text-ink">{card.title}</h3>
              <p className="mt-4 max-w-xl text-base leading-8 text-soft-ink">{card.description}</p>
              {'to' in card ? (
                <Link
                  to={card.to}
                  className="mt-8 inline-flex rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
                >
                  {card.buttonLabel}
                </Link>
              ) : (
                <a
                  href={card.href}
                  className="mt-8 inline-flex rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
                >
                  {card.buttonLabel}
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <SectionHeading
          eyebrow="Browse photographers by shoot type"
          title="Browse photographers by shoot type"
          description="Explore marketplace categories so you can quickly compare relevant creators before sending a message or starting Smart Match."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {marketplaceCategories.map((category) => (
            <PortfolioCard key={category.name} category={category} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <SectionHeading
          eyebrow="Why use PhotoMatch?"
          title="Why use PhotoMatch?"
          description="PhotoMatch is built to help clients search smarter, compare faster, and discover creators in a more structured way."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {platformBenefits.map((benefit) => (
            <article
              key={benefit.title}
              className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/70 p-8 shadow-[0_20px_60px_rgba(73,56,37,0.08)]"
            >
              <h3 className="font-display text-3xl text-ink">{benefit.title}</h3>
              <p className="mt-4 text-sm leading-7 text-soft-ink">{benefit.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <SectionHeading
          eyebrow="Budget Filters"
          title="Find creators that fit your budget"
          description="Start with a budget range and then compare creators whose pricing fits the type of shoot you are planning."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-4">
          {budgetFilters.map((budget) => (
            <article
              key={budget.title}
              className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/72 p-7 shadow-[0_20px_60px_rgba(73,56,37,0.08)]"
            >
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">Budget range</p>
              <h3 className="mt-4 font-display text-4xl leading-none text-ink">{budget.title}</h3>
              <p className="mt-4 text-sm leading-7 text-soft-ink">{budget.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <SectionHeading
          eyebrow="Testimonials"
          title="Built to make photographer discovery easier and faster."
          description="These reflections are written from the point of view of clients using the platform to browse, compare, and match with creators."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <article
              key={testimonial.name}
              className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/70 p-8 shadow-[0_20px_60px_rgba(73,56,37,0.08)]"
            >
              <p className="text-base leading-8 text-soft-ink">“{testimonial.quote}”</p>
              <p className="mt-6 font-semibold text-ink">{testimonial.name}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <SectionHeading
          eyebrow="FAQ"
          title="Questions clients often ask before they start matching or browsing."
          description="Get clear on how PhotoMatch works before you begin comparing creators or posting a request."
        />

        <div className="mt-10 space-y-4">
          {faqs.map((faq) => (
            <FaqItem key={faq.question} item={faq} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-18 lg:px-10">
        <div className="rounded-[2.5rem] border border-[color:var(--color-stroke)] bg-ink px-8 py-12 text-white shadow-[0_25px_80px_rgba(43,36,31,0.24)] sm:px-12">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#dcc8af]">Ready to start?</p>
          <h2 className="mt-5 max-w-3xl font-display text-5xl leading-none sm:text-6xl">
            Ready to find your photographer?
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#f1e7da] sm:text-lg">
            Start with Smart Match, browse creators, or post a request for photographers to respond.
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link
              to="/book"
              className="rounded-full bg-white px-6 py-3 text-center text-sm font-semibold text-ink transition hover:bg-[#f6efe4]"
            >
              Start Smart Match
            </Link>
            <Link
              to="/photographers"
              className="rounded-full border border-white/15 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Browse Photographers
            </Link>
            <Link
              to="/photography-jobs"
              className="rounded-full border border-white/15 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Post a Job Request
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
