import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle'

const portfolioCards = [
  {
    title: 'Eternal Moments',
    description: 'Wedding storytelling for couples who want warm, timeless coverage.',
    image: '/home-hero-wedding.jpeg',
  },
  {
    title: 'Brand & Portraits',
    description: 'Personal branding portraits that feel polished and human.',
    image: '/brand-portraits-card.jpg',
  },
  {
    title: 'Lifestyle Sessions',
    description: 'Relaxed family, graduation, and milestone shoots with heart.',
    image: '/home-cta-background.jpeg',
  },
]

const calendarDays = [
  ['26', '27', '28', '29', '30', '31', '1'],
  ['2', '3', '4', '5', '6', '7', '8'],
  ['9', '10', '11', '12', '13', '14', '15'],
  ['16', '17', '18', '19', '20', '21', '22'],
  ['23', '24', '25', '26', '27', '28', '29'],
  ['30', '1', '2', '3', '4', '5', '6'],
]

const featureRows = [
  {
    id: 'portfolio',
    title: 'Build a portfolio clients want to click into',
    description:
      'Upload your strongest work, organise it by specialty, and make it easy for clients to understand your style before they ever message you.',
    actionLabel: 'Add your portfolio',
    actionHref: '/signup/photographer',
    visual: (
      <div className="grid gap-5 md:grid-cols-3 lg:gap-8">
        {portfolioCards.map((card) => (
          <article
            key={card.title}
            className="overflow-hidden rounded-[2rem] border border-[color:var(--color-stroke)] bg-white shadow-[0_24px_60px_rgba(17,17,17,0.08)]"
          >
            <div className="h-72 overflow-hidden bg-[#f4f4f4] lg:h-80">
              <img src={card.image} alt={card.title} className="h-full w-full object-cover" />
            </div>
            <div className="space-y-4 p-6 lg:p-7">
              <div>
                <h3 className="text-[1.7rem] font-semibold leading-tight text-ink">{card.title}</h3>
                <p className="mt-3 text-base leading-7 text-soft-ink">{card.description}</p>
              </div>
              <span className="inline-flex items-center gap-2 text-base font-semibold text-ink">
                View portfolio
                <span aria-hidden="true">→</span>
              </span>
            </div>
          </article>
        ))}
      </div>
    ),
  },
  {
    id: 'availability',
    title: 'Share your availability with confidence',
    description:
      'Show available, booked, and blocked dates so clients can reach out when you are actually free instead of guessing and waiting.',
    actionLabel: 'Manage calendar',
    actionHref: '/signup/photographer',
    visual: (
      <div className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white p-5 shadow-[0_18px_45px_rgba(17,17,17,0.07)] sm:p-7">
        <div className="flex flex-col gap-4 border-b border-[color:var(--color-stroke)] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <button type="button" className="text-lg text-soft-ink" aria-label="Previous month">
              ‹
            </button>
            <p className="text-lg font-semibold text-ink">June 2026</p>
            <button type="button" className="text-lg text-soft-ink" aria-label="Next month">
              ›
            </button>
          </div>
          <span className="inline-flex w-fit rounded-full border border-[color:var(--color-stroke)] px-4 py-2 text-sm font-semibold text-ink">
            Manage availability
          </span>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-2 text-center text-xs font-semibold uppercase tracking-[0.18em] text-soft-ink">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
            <span key={day} className="py-2">
              {day}
            </span>
          ))}
        </div>

        <div className="mt-2 space-y-2">
          {calendarDays.map((week, weekIndex) => (
            <div key={`week-${weekIndex}`} className="grid grid-cols-7 gap-2">
              {week.map((day) => {
                const isSelected = day === '12' && weekIndex === 2
                const dotTone = day === '14' || day === '24' || day === '25'
                  ? 'bg-emerald-500'
                  : day === '19' || day === '21'
                    ? 'bg-rose-400'
                    : day === '26' && weekIndex === 4
                      ? 'bg-violet-500'
                      : null

                return (
                  <div
                    key={`${weekIndex}-${day}`}
                    className={`flex h-14 flex-col items-center justify-center rounded-2xl border border-[color:var(--color-stroke)] text-sm font-medium ${
                      isSelected ? 'bg-[#111111] text-white shadow-[0_12px_24px_rgba(17,17,17,0.15)]' : 'bg-[#fcfcfc] text-ink'
                    }`}
                  >
                    <span>{day}</span>
                    <span
                      className={`mt-1 h-1.5 w-1.5 rounded-full ${
                        isSelected ? 'bg-white' : dotTone || 'bg-transparent'
                      }`}
                    />
                  </div>
                )
              })}
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-4 text-sm text-soft-ink">
          {[
            ['Available', 'bg-emerald-500'],
            ['Booked', 'bg-rose-400'],
            ['Blocked', 'bg-violet-500'],
          ].map(([label, tone]) => (
            <span key={label} className="inline-flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${tone}`} />
              {label}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'quotes',
    title: 'Send polished quotes without juggling extra tools',
    description:
      'Turn enquiries into professional proposals with your package, shoot length, deliverables, and pricing all in one clean workflow.',
    actionLabel: 'Create a quote',
    actionHref: '/signup/photographer',
    visual: (
      <div className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white p-5 shadow-[0_18px_45px_rgba(17,17,17,0.07)] sm:p-7">
        <div className="flex flex-col gap-4 border-b border-[color:var(--color-stroke)] pb-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-center gap-4">
            <img
              src="/default-user-profile.jpeg"
              alt="Client profile"
              className="h-14 w-14 rounded-full object-cover"
            />
            <div>
              <p className="text-lg font-semibold text-ink">Samantha & Daniel</p>
              <p className="text-sm text-soft-ink">Wedding shoot • 18 October 2026</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-sm font-medium text-soft-ink">Quote #PM-2457</p>
            <span className="rounded-full bg-[#edf8ef] px-3 py-1 text-xs font-semibold text-[#2f7a42]">Pending</span>
          </div>
        </div>

        <div className="grid gap-4 py-5 sm:grid-cols-2 xl:grid-cols-5">
          {[
            ['Package', 'Premium Wedding'],
            ['Shoot Duration', '8 hours'],
            ['Price', '$2,400'],
            ['Turnaround', '10 days'],
            ['Deliverables', '600+ edited photos'],
          ].map(([label, value]) => (
            <div key={label} className="rounded-[1.4rem] bg-[#fafafa] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-soft-ink">{label}</p>
              <p className="mt-2 text-base font-semibold text-ink">{value}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <ul className="space-y-2 text-sm text-soft-ink">
            {['Online gallery included', 'Printing release ready', 'Optional second shooter add-on'].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#111111] text-xs text-white">✓</span>
                {item}
              </li>
            ))}
          </ul>
          <span className="inline-flex w-fit rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white">
            View &amp; send quote
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'messages',
    title: 'Keep every client conversation in one thread',
    description:
      'Reply faster, share updates, and stay on top of the booking journey without searching across DMs, email, and notes.',
    actionLabel: 'Open messages',
    actionHref: '/signup/photographer',
    visual: (
      <div className="grid gap-4 lg:grid-cols-[0.95fr_1.35fr]">
        <div className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white p-4 shadow-[0_18px_45px_rgba(17,17,17,0.07)]">
          <div className="rounded-[1.4rem] border border-[color:var(--color-stroke)] px-4 py-3 text-sm text-soft-ink">
            Search conversations...
          </div>
          <div className="mt-4 space-y-3">
            {[
              ['Samantha & Daniel', 'Loved your portfolio. Are you free on 18 Oct?', '2m'],
              ['Arjun Mehta', 'Can we schedule a quick call?', '1h'],
              ['Priya & Karan', 'Thanks for the package details.', 'Yesterday'],
            ].map(([name, message, time], index) => (
              <div
                key={name}
                className={`rounded-[1.4rem] border p-4 ${
                  index === 0 ? 'border-[#111111] bg-[#fafafa]' : 'border-[color:var(--color-stroke)] bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-ink">{name}</p>
                  <span className="text-xs text-soft-ink">{time}</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-soft-ink">{message}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white p-5 shadow-[0_18px_45px_rgba(17,17,17,0.07)] sm:p-6">
          <div className="flex flex-col gap-4 border-b border-[color:var(--color-stroke)] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-lg font-semibold text-ink">Samantha & Daniel</p>
              <p className="text-sm text-soft-ink">Wedding • 18 October 2026</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-soft-ink">
              <span className="text-ink">Quoting</span>
              <span>Shoot prep</span>
              <span>Finished</span>
            </div>
          </div>

          <div className="space-y-4 py-5">
            <div className="max-w-[72%] rounded-[1.4rem] bg-[#f5f5f5] px-4 py-3 text-sm leading-6 text-ink">
              Hi! We loved your portfolio and would like to know your availability for our wedding date.
            </div>
            <div className="ml-auto max-w-[72%] rounded-[1.4rem] bg-[#111111] px-4 py-3 text-sm leading-6 text-white">
              Thank you. I&apos;m available on your date and can share a tailored proposal today.
            </div>
            <div className="max-w-[72%] rounded-[1.4rem] bg-[#f5f5f5] px-4 py-3 text-sm leading-6 text-ink">
              That sounds perfect. Please send us the premium package details too.
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-[1.4rem] border border-[color:var(--color-stroke)] px-4 py-3 text-sm text-soft-ink">
            <span className="flex-1">Type a message...</span>
            <span>☺</span>
            <span>➤</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'opportunities',
    title: 'Discover nearby jobs that fit your style and pricing',
    description:
      'Browse open requests in your area, respond to good-fit projects quickly, and keep your calendar filled with more relevant enquiries.',
    actionLabel: 'Browse opportunities',
    actionHref: '/photography-jobs',
    visual: (
      <div className="grid gap-4 lg:grid-cols-[1fr_0.92fr]">
        <div className="space-y-3 rounded-[2rem] border border-[color:var(--color-stroke)] bg-white p-4 shadow-[0_18px_45px_rgba(17,17,17,0.07)]">
          {[
            ['Wedding', 'Singapore', '18 Oct 2026', '$2,000 - $3,000'],
            ['Family Photoshoot', 'Singapore', '7 Jul 2026', '$300 - $600'],
            ['Corporate Event', 'Singapore', '21 Jun 2026', '$800 - $1,500'],
          ].map(([title, location, date, budget], index) => (
            <div
              key={title}
              className={`flex flex-col gap-3 rounded-[1.5rem] border p-4 sm:flex-row sm:items-center sm:justify-between ${
                index === 0 ? 'border-[#111111] bg-[#fafafa]' : 'border-[color:var(--color-stroke)] bg-white'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-ink">{title}</p>
                  {index < 2 ? (
                    <span className="rounded-full bg-[#eef2ff] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5260d8]">
                      New
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-sm text-soft-ink">{location} • {date}</p>
              </div>
              <p className="text-sm font-semibold text-ink">{budget}</p>
            </div>
          ))}
        </div>

        <div className="relative overflow-hidden rounded-[2rem] border border-[color:var(--color-stroke)] bg-[linear-gradient(135deg,#f8f6f2_0%,#ffffff_45%,#f1efe9_100%)] p-6 shadow-[0_18px_45px_rgba(17,17,17,0.07)]">
          <div className="absolute left-[18%] top-[25%] h-3 w-3 rounded-full bg-[#2563eb]" />
          <div className="absolute right-[18%] top-[18%] flex h-11 w-11 items-center justify-center rounded-full border border-white bg-[#111111] text-white shadow-[0_12px_24px_rgba(17,17,17,0.15)]">
            📷
          </div>
          <div className="absolute left-[24%] bottom-[18%] flex h-11 w-11 items-center justify-center rounded-full border border-white bg-[#111111] text-white shadow-[0_12px_24px_rgba(17,17,17,0.15)]">
            📷
          </div>
          <div className="absolute right-[24%] bottom-[24%] flex h-11 w-11 items-center justify-center rounded-full border border-white bg-[#111111] text-white shadow-[0_12px_24px_rgba(17,17,17,0.15)]">
            📷
          </div>
          <div className="absolute inset-0 opacity-60" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(0,0,0,0.06) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
          <div className="relative mx-auto mt-24 w-fit rounded-[1.5rem] bg-white px-5 py-4 shadow-[0_18px_35px_rgba(17,17,17,0.09)]">
            <p className="text-lg font-semibold text-ink">5 new requests</p>
            <p className="mt-1 text-sm text-soft-ink">near your location this week</p>
          </div>
        </div>
      </div>
    ),
  },
]

function FeatureRow({ feature, reverse = false }) {
  if (feature.id === 'portfolio' || feature.id === 'messages') {
    return (
      <section id={feature.id} className="space-y-12">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-4xl leading-[0.95] text-ink sm:text-5xl lg:text-6xl">
            {feature.title}
          </h2>
          <p className="mt-5 text-base leading-8 text-soft-ink sm:text-lg">
            {feature.description}
          </p>
          <Link
            to={feature.actionHref}
            className="mt-7 inline-flex rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-[#f6f6f6]"
          >
            {feature.actionLabel}
          </Link>
        </div>
        <div>{feature.visual}</div>
      </section>
    )
  }

  return (
    <section
      id={feature.id}
      className={`grid gap-10 lg:items-center ${reverse ? 'lg:grid-cols-[0.9fr_1.3fr]' : 'lg:grid-cols-[0.9fr_1.3fr]'}`}
    >
      <div className={reverse ? 'lg:order-2' : ''}>
        <h2 className="max-w-md font-display text-4xl leading-[0.95] text-ink sm:text-5xl">
          {feature.title}
        </h2>
        <p className="mt-5 max-w-md text-base leading-8 text-soft-ink sm:text-lg">
          {feature.description}
        </p>
        <Link
          to={feature.actionHref}
          className="mt-7 inline-flex rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-[#f6f6f6]"
        >
          {feature.actionLabel}
        </Link>
      </div>
      <div className={reverse ? 'lg:order-1' : ''}>{feature.visual}</div>
    </section>
  )
}

function ForPhotographersPage() {
  usePageTitle('For Photographers | PhotoMatch')

  return (
    <div className="bg-[linear-gradient(180deg,#ffffff_0%,#fbfaf7_55%,#ffffff_100%)]">
      <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.94)_0%,rgba(255,255,255,0.88)_20%,rgba(255,255,255,0.55)_36%,rgba(255,255,255,0.14)_54%,rgba(255,255,255,0.02)_72%,rgba(255,255,255,0)_100%)]" />
          <div className="relative">
            <img
              src="/for-photographers-hero.png"
              alt="Photographer growing her business with PhotoMatch"
              className="h-full min-h-[420px] w-full scale-[1.14] object-cover object-[62%_0%] lg:min-h-[620px] lg:scale-[1.2]"
            />
          </div>
          <div className="absolute inset-0 flex items-center">
            <div className="max-w-xl px-8 py-10 sm:px-12 lg:px-16">
              <p className="text-sm font-semibold uppercase tracking-[0.45em] text-soft-ink">
                For Photographers
              </p>
              <h1 className="mt-5 max-w-lg font-display text-5xl leading-[0.92] text-ink sm:text-6xl lg:text-7xl">
                Grow your photography business with PhotoMatch
              </h1>
              <p className="mt-6 max-w-md text-base leading-8 text-[#4e4a43] sm:text-lg">
                Showcase your work, manage enquiries, send quotes, and get discovered by clients who are actively looking for photographers.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/signup/photographer"
                  className="inline-flex rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold !text-white transition hover:bg-[#2a2a2a]"
                >
                  Join as Photographer
                </Link>
                <a
                  href="#portfolio"
                  className="inline-flex rounded-full border border-[color:rgba(17,17,17,0.12)] bg-white/88 px-6 py-3 text-sm font-semibold text-ink backdrop-blur-sm transition hover:bg-white"
                >
                  Learn how it works
                </a>
              </div>
            </div>
          </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
        <div className="mt-20 space-y-[4.5rem] lg:mt-24">
          {featureRows.map((feature, index) => (
            <FeatureRow
              key={feature.id}
              feature={feature}
              reverse={index % 2 === 1}
            />
          ))}
        </div>

        <section className="mt-20 overflow-hidden rounded-[2.5rem] border border-[color:var(--color-stroke)] bg-[#f7f3ec] shadow-[0_24px_55px_rgba(17,17,17,0.07)] lg:mt-24">
          <div className="grid gap-8 px-6 py-8 lg:grid-cols-[0.7fr_1.3fr] lg:px-10 lg:py-10">
            <div className="flex items-end">
              <img
                src="/home-cta-background.jpeg"
                alt="Camera-ready clients"
                className="h-52 w-full rounded-[2rem] object-cover lg:h-full"
              />
            </div>
            <div className="flex flex-col justify-center">
              <h2 className="font-display text-4xl leading-[0.95] text-ink sm:text-5xl">
                Join PhotoMatch as a photographer
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-8 text-soft-ink sm:text-lg">
                Get discovered, stay organised, and grow your bookings with a profile built for serious client enquiries.
              </p>
              <div className="mt-7">
                <Link
                  to="/signup/photographer"
                  className="inline-flex rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold !text-white transition hover:bg-[#2a2a2a]"
                >
                  Create photographer account
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default ForPhotographersPage
