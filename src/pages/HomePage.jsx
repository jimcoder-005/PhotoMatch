import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import SectionHeading from '../components/SectionHeading'
import usePageTitle from '../hooks/usePageTitle'
import { useAuth } from '../context/AuthContext'
import { getMarketplacePhotographers } from '../lib/photographerDirectory'
import { getPhotographerPublicProfile } from '../lib/photographerProfiles'
import { fetchEventGalleryImages } from '../lib/portfolioImages'

const heroSearchDefaults = {
  eventDate: new Date().toISOString().slice(0, 10),
  category: 'Wedding',
  serviceType: 'Photography',
}

const heroCategories = ['Wedding', 'Portrait', 'Birthday', 'Graduation', 'Sports', 'Events']
const heroServiceTypes = ['Photography', 'Videography', 'Photo & Video']

const featureSteps = [
  {
    title: 'Smart Match',
    description: 'Get tailored photographer matches based on your event, budget, and style.',
  },
  {
    title: 'Compare photographers side by side',
    description: 'Review portfolios, pricing, and availability in one clear comparison.',
  },
  {
    title: 'Message and confirm booking',
    description: 'Receive quotes, align on details, and confirm your shoot in one thread.',
  },
]

const fallbackCategoryCards = [
  {
    name: 'Wedding',
    description: 'Elegant coverage for full-day celebrations.',
    image: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1400&q=80',
  },
  {
    name: 'Portrait',
    description: 'Personal sessions with a polished editorial feel.',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=80',
  },
  {
    name: 'Birthday',
    description: 'Family milestones and joyful celebrations.',
    image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1400&q=80',
  },
  {
    name: 'Graduation',
    description: 'Campus portraits and family keepsakes.',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1400&q=80',
  },
  {
    name: 'Sports',
    description: 'Fast, energetic action and athlete-focused moments.',
    image: '/home-sports-card.jpeg',
    imagePosition: 'center 52%',
    lockImage: true,
  },
  {
    name: 'Events',
    description: 'Live coverage for launches, celebrations, and gatherings.',
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1400&q=80',
  },
]

const fallbackCreators = [
  {
    id: 'featured-alex-teo',
    name: 'Alex Teo',
    tagline: 'Wedding Photographer',
    location: 'Singapore',
    rating: 5,
    startingPrice: 800,
    coverPhoto: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'featured-tammy-shuang',
    name: 'Tammy Shuang',
    tagline: 'Portrait Photographer',
    location: 'Singapore',
    rating: 4.9,
    startingPrice: 650,
    coverPhoto: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'featured-yangraphs',
    name: 'yangraphs',
    tagline: 'Sports Photographer',
    location: 'Singapore',
    rating: 5,
    startingPrice: 500,
    coverPhoto: 'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'featured-eli',
    name: 'Kai Soh',
    tagline: 'Event Photographer',
    location: 'Singapore',
    rating: 4.8,
    startingPrice: 720,
    coverPhoto: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
  },
]

const featuredCreatorNames = ['Alex Teo', 'Tammy Shuang', 'yangraphs']

const trustBadges = [
  { icon: '◎', label: 'Verified photographers' },
  { icon: '⇄', label: 'Compare easily' },
  { icon: '◈', label: 'Message & book securely' },
]

const calendarWeekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function getMonthStart(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function addCalendarMonths(date, offset) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1)
}

function buildCalendarDays(monthDate) {
  const start = getMonthStart(monthDate)
  const gridStart = new Date(start)
  gridStart.setDate(1 - start.getDay())

  return Array.from({ length: 35 }, (_, index) => {
    const value = new Date(gridStart)
    value.setDate(gridStart.getDate() + index)
    return value
  })
}

function formatHeroDateLabel(value) {
  if (!value) {
    return 'Select date'
  }

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return 'Select date'
  }

  return date.toLocaleDateString('en-SG', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

function formatCalendarMonthLabel(value) {
  return value.toLocaleDateString('en-SG', {
    month: 'long',
    year: 'numeric',
  })
}

function normalizeCategoryKey(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
}

const categoryAliases = {
  wedding: new Set(['wedding']),
  portrait: new Set(['portrait']),
  birthday: new Set(['birthday']),
  graduation: new Set(['graduation']),
  sports: new Set(['sports', 'sport']),
  events: new Set(['events', 'event']),
}

function HomePage() {
  usePageTitle('PhotoMatch')
  const navigate = useNavigate()
  const { users, publicPhotographerProfiles } = useAuth()
  const [heroFilters, setHeroFilters] = useState(heroSearchDefaults)
  const [categoryCards, setCategoryCards] = useState(fallbackCategoryCards)
  const [openHeroPanel, setOpenHeroPanel] = useState(null)
  const [calendarMonth, setCalendarMonth] = useState(() => getMonthStart(new Date()))

  const marketplaceCreators = useMemo(
    () => getMarketplacePhotographers(users, publicPhotographerProfiles),
    [publicPhotographerProfiles, users],
  )

  const featuredCreators = useMemo(() => {
    if (!marketplaceCreators.length) {
      return fallbackCreators.slice(0, 3)
    }

    const creatorCards = marketplaceCreators.map((creator, index) => {
      const profile = getPhotographerPublicProfile(creator, users)

      return {
        id: creator.id,
        name: profile.name,
        tagline: profile.tagline,
        location: profile.location,
        rating: profile.rating,
        startingPrice: profile.startingPrice,
        coverPhoto: profile.coverPhoto || creator.coverPhoto || creator.portfolioSamples?.[0] || fallbackCreators[index % fallbackCreators.length].coverPhoto,
      }
    })

    const preferredCreators = featuredCreatorNames
      .map((name) => creatorCards.find((creator) => creator.name?.toLowerCase() === name.toLowerCase()))
      .filter(Boolean)

    if (preferredCreators.length === featuredCreatorNames.length) {
      return preferredCreators
    }

    return featuredCreatorNames.map((name, index) => {
      const matchedCreator = preferredCreators.find((creator) => creator.name?.toLowerCase() === name.toLowerCase())
      return matchedCreator || fallbackCreators[index]
    })
  }, [marketplaceCreators, users])

  useEffect(() => {
    let isCancelled = false

    async function loadCategoryCards() {
      try {
        const galleryRows = await fetchEventGalleryImages()

        if (isCancelled) {
          return
        }

        const nextCards = fallbackCategoryCards.map((card) => {
          if (card.lockImage) {
            return card
          }

          const aliases = categoryAliases[normalizeCategoryKey(card.name)] || new Set([normalizeCategoryKey(card.name)])
          const matchedRow = galleryRows.find((row) => aliases.has(normalizeCategoryKey(row.eventType)))
          const previewImage = matchedRow?.photos?.[0]?.image

          return previewImage
            ? {
                ...card,
                image: previewImage,
              }
            : card
        })

        setCategoryCards(nextCards)
      } catch {
        if (!isCancelled) {
          setCategoryCards(fallbackCategoryCards)
        }
      }
    }

    loadCategoryCards()

    return () => {
      isCancelled = true
    }
  }, [])

  function updateHeroFilter(key, value) {
    setHeroFilters((current) => ({
      ...current,
      [key]: value,
    }))
  }

  function toggleHeroPanel(panelName) {
    setOpenHeroPanel((current) => (current === panelName ? null : panelName))
  }

  function handleHeroDateChange(value) {
    updateHeroFilter('eventDate', value)
    setCalendarMonth(getMonthStart(new Date(`${value}T00:00:00`)))
    setOpenHeroPanel(null)
  }

  function handleFindPhotographer() {
    navigate('/photographers')
  }

  const calendarDays = useMemo(() => buildCalendarDays(calendarMonth), [calendarMonth])
  const selectedDateValue = heroFilters.eventDate
    ? new Date(`${heroFilters.eventDate}T00:00:00`)
    : null

  return (
    <div>
      <section className="w-full">
        <div className="relative w-full border-y border-[color:var(--color-stroke)] bg-black shadow-[0_40px_90px_rgba(0,0,0,0.14)]">
          <img
            src="/home-hero-wedding.jpeg"
            alt="Wedding couple hero"
            className="h-[44rem] w-full object-cover object-center md:h-[48rem] xl:h-[50rem]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(20,16,14,0.78)_0%,rgba(20,16,14,0.58)_34%,rgba(20,16,14,0.18)_60%,rgba(20,16,14,0.1)_100%)]" />

          <div className="absolute inset-0 z-10 flex flex-col justify-between overflow-visible p-6 sm:p-8 lg:p-10 xl:p-12">
            <div className="max-w-xl pt-4 sm:pt-8">
              <p className="text-xs font-semibold uppercase tracking-[0.38em] text-white/72">Creator marketplace</p>
              <h1 className="mt-5 max-w-lg font-display text-5xl leading-[0.95] text-white sm:text-6xl xl:text-7xl">
                Find the right photographer for your event.
              </h1>
              <p className="mt-6 max-w-md text-base leading-8 text-white/86 sm:text-lg">
                Compare portfolios, prices, availability, and styles in one place.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/book"
                  className="rounded-full bg-[#111111] px-6 py-3 text-center text-sm font-semibold !text-white transition hover:bg-[#2a2a2a]"
                >
                  Start Smart Match
                </Link>
                <Link
                  to="/photographers"
                  className="rounded-full border border-white/30 bg-white px-6 py-3 text-center text-sm font-semibold !text-[#111111] transition hover:bg-[#f5f5f5]"
                >
                  Browse Photographers
                </Link>
              </div>
            </div>

            <div className="mt-8">
              <div className="relative">
                <div className="rounded-[2.25rem] border border-[color:var(--color-stroke)] bg-white/96 p-3 shadow-[0_18px_42px_rgba(0,0,0,0.12)] backdrop-blur">
                  <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
                    <div className="relative min-w-0 flex-1">
                      <HeroSegmentButton
                        label="Date"
                        value={formatHeroDateLabel(heroFilters.eventDate)}
                        isActive={openHeroPanel === 'date'}
                        onClick={() => toggleHeroPanel('date')}
                      />

                      {openHeroPanel === 'date' ? (
                        <div className="absolute left-0 top-[calc(100%+1rem)] z-20 w-full max-w-[24rem] rounded-[2rem] border border-[color:var(--color-stroke)] bg-white p-6 shadow-[0_28px_60px_rgba(0,0,0,0.12)]">
                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => setCalendarMonth((current) => addCalendarMonths(current, -1))}
                              className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] text-xl text-[#111111] transition hover:bg-[#f5f5f5]"
                            >
                              ‹
                            </button>
                            <p className="text-2xl font-semibold text-[#111111]">{formatCalendarMonthLabel(calendarMonth)}</p>
                            <button
                              type="button"
                              onClick={() => setCalendarMonth((current) => addCalendarMonths(current, 1))}
                              className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] text-xl text-[#111111] transition hover:bg-[#f5f5f5]"
                            >
                              ›
                            </button>
                          </div>

                          <div className="mt-6 grid grid-cols-7 gap-y-4 text-center text-lg text-[#6b7280]">
                            {calendarWeekdays.map((weekday) => (
                              <span key={weekday}>{weekday}</span>
                            ))}
                          </div>

                          <div className="mt-4 grid grid-cols-7 gap-y-3 text-center">
                            {calendarDays.map((day) => {
                              const isCurrentMonth = day.getMonth() === calendarMonth.getMonth()
                              const isoValue = day.toISOString().slice(0, 10)
                              const isSelected =
                                selectedDateValue &&
                                day.getFullYear() === selectedDateValue.getFullYear() &&
                                day.getMonth() === selectedDateValue.getMonth() &&
                                day.getDate() === selectedDateValue.getDate()

                              return (
                                <button
                                  key={isoValue}
                                  type="button"
                                  onClick={() => handleHeroDateChange(isoValue)}
                                  className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full text-xl transition ${
                                    isSelected
                                      ? 'bg-[#f3f4f6] text-[#111111]'
                                      : isCurrentMonth
                                        ? 'text-[#111111] hover:bg-[#f5f5f5]'
                                        : 'text-[#d1d5db]'
                                  }`}
                                >
                                  {day.getDate()}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <div className="relative min-w-0 flex-1">
                      <HeroSegmentButton
                        label="Category"
                        value={heroFilters.category}
                        isActive={openHeroPanel === 'category'}
                        onClick={() => toggleHeroPanel('category')}
                      />

                      {openHeroPanel === 'category' ? (
                        <HeroDropdownPanel
                          items={heroCategories}
                          activeValue={heroFilters.category}
                          onSelect={(value) => {
                            updateHeroFilter('category', value)
                            setOpenHeroPanel(null)
                          }}
                          getIcon={(value) => categoryIcons[normalizeCategoryKey(value)] || '◌'}
                          panelClassName="max-w-[26rem]"
                        />
                      ) : null}
                    </div>

                    <div className="relative min-w-0 flex-1">
                      <HeroSegmentButton
                        label="Type"
                        value={heroFilters.serviceType}
                        isActive={openHeroPanel === 'type'}
                        onClick={() => toggleHeroPanel('type')}
                      />

                      {openHeroPanel === 'type' ? (
                        <HeroDropdownPanel
                          items={heroServiceTypes}
                          activeValue={heroFilters.serviceType}
                          onSelect={(value) => {
                            updateHeroFilter('serviceType', value)
                            setOpenHeroPanel(null)
                          }}
                          getIcon={(value) => serviceTypeIcons[value] || '◌'}
                          panelClassName="max-w-[22rem]"
                        />
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={handleFindPhotographer}
                      className="inline-flex h-[4.5rem] items-center justify-center rounded-full bg-[#111111] px-8 text-lg font-semibold !text-white transition hover:bg-[#2a2a2a] lg:min-w-[17rem]"
                    >
                      Find Photographer
                    </button>
                  </div>
                </div>

              </div>

              <div className="mt-4 flex flex-col gap-3 text-white/92 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
                {trustBadges.map((badge) => (
                  <div key={badge.label} className="flex items-center gap-3 text-sm font-medium">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-white/10 text-sm">
                      {badge.icon}
                    </span>
                    <span>{badge.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <SectionHeading
          eyebrow="Meet our creators"
          title="Discover talented photographers"
          description="Browse a curated set of creators and jump straight into their portfolio and availability."
          align="center"
        />

        <div className="mt-10 grid gap-8 xl:grid-cols-3">
          {featuredCreators.map((creator, index) => (
            <article
              key={creator.id}
              className="overflow-hidden rounded-[2rem] border border-[color:var(--color-stroke)] bg-white shadow-[0_20px_60px_rgba(0,0,0,0.06)]"
            >
              <div className="relative h-[17rem] overflow-hidden">
                <img
                  src={creator.coverPhoto}
                  alt={creator.name}
                  className="h-full w-full object-cover transition duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/22 via-transparent to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-white/92 px-3 py-1 text-xs font-semibold text-[#111111] shadow-sm">
                  {index % 2 === 0 ? 'Top Rated' : 'Featured'}
                </span>
              </div>

              <div className="p-6">
                <h3 className="font-display text-[2.2rem] leading-none text-[#111111]">{creator.name}</h3>
                <p className="mt-3 text-base text-[#6b7280]">{creator.location}</p>
                  <Link
                    to={`/photographers/${creator.id}`}
                    className="mt-6 inline-flex text-sm font-semibold !text-[#111111] transition hover:opacity-70"
                  >
                    View portfolio & availability
                  </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8 lg:px-10">
        <SectionHeading
          eyebrow="PhotoMatch features"
          title="Why choose PhotoMatch?"
          description="A complete workflow for discovering, comparing, and booking photographers."
          align="center"
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {featureSteps.map((step, index) => (
            <article
              key={step.title}
              className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white px-7 py-8 shadow-[0_20px_60px_rgba(0,0,0,0.06)]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3f4f6] text-sm font-semibold text-[#111111]">
                0{index + 1}
              </div>
              <h3 className="mt-6 font-display text-3xl leading-none text-[#111111]">{step.title}</h3>
              <p className="mt-4 text-sm leading-7 text-[#6b7280]">{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <SectionHeading
          eyebrow="Browse by shoot type"
          title="Explore popular categories"
          description="Start with the kind of shoot you have in mind."
          align="center"
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {categoryCards.map((category) => (
            <article
              key={category.name}
              className="group relative overflow-hidden rounded-[2rem] border border-[color:var(--color-stroke)] shadow-[0_20px_60px_rgba(0,0,0,0.06)]"
            >
              <div className="relative h-72 overflow-hidden">
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  style={category.imagePosition ? { objectPosition: category.imagePosition } : undefined}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(20,16,14,0.68)] via-[rgba(20,16,14,0.1)] to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <h3 className="font-display text-4xl">{category.name}</h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-white/82">{category.description}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="w-full pt-10 pb-0">
        <div className="relative w-full overflow-hidden border-y border-[color:var(--color-stroke)] shadow-[0_30px_80px_rgba(0,0,0,0.12)]">
          <img
            src="/home-cta-background.jpeg"
            alt="Lifestyle portrait call to action"
            className="h-[30rem] w-full object-cover object-center sm:h-[34rem]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(24,20,18,0.74)_0%,rgba(24,20,18,0.56)_30%,rgba(24,20,18,0.24)_58%,rgba(24,20,18,0.18)_100%)]" />

          <div className="absolute inset-0 flex items-center px-6 py-12 sm:px-10 lg:px-16 xl:px-20">
            <div className="max-w-3xl text-white">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-white/78">Ready to start?</p>
              <h2 className="mt-5 font-display text-5xl leading-none sm:text-6xl">
                Ready to find your photographer?
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-8 text-white/86 sm:text-lg">
                Start with Smart Match or browse creators manually.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  to="/book"
                  className="rounded-full bg-white px-6 py-3 text-center text-sm font-semibold !text-[#111111] transition hover:bg-[#f5f5f5]"
                >
                  Start Smart Match
                </Link>
                <Link
                  to="/photographers"
                  className="rounded-full bg-white px-6 py-3 text-center text-sm font-semibold !text-[#111111] transition hover:bg-[#f5f5f5]"
                >
                  Browse Photographers
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[88rem] px-6 py-16 text-center lg:px-10">
        <div className="mx-auto max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#6b7280]">For photographers</p>
          <h2 className="mt-5 font-display text-4xl leading-none text-[#111111] sm:text-5xl">
            Are you a photographer?
          </h2>
          <p className="mt-5 text-base leading-8 text-[#4b5563] sm:text-lg">
            Grow your bookings, showcase your portfolio, and receive client requests that match your style.
          </p>
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            to="/for-photographers"
            className="inline-flex min-w-[15rem] items-center justify-center rounded-full bg-[#111111] px-7 py-4 text-center text-sm font-semibold !text-white transition hover:bg-[#2a2a2a]"
          >
            Join as Photographer
          </Link>
        </div>
      </section>
    </div>
  )
}

const categoryIcons = {
  wedding: '♡',
  portrait: '✦',
  birthday: '✦',
  graduation: '✺',
  sports: '◈',
  events: '⌘',
}

const serviceTypeIcons = {
  Photography: '◉',
  Videography: '▣',
  'Photo & Video': '◎',
}

function HeroSegmentButton({ label, value, isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-[4.5rem] w-full items-center justify-between rounded-full border border-transparent px-6 text-left transition ${
        isActive ? 'border-[color:var(--color-border-strong)] bg-[#f8f8f8]' : 'bg-transparent hover:bg-[#f8f8f8]'
      }`}
    >
      <div>
        <p className="text-sm font-medium text-[#6b7280]">{label}</p>
        <p className="mt-1 text-[1.05rem] font-semibold text-[#111111]">{value}</p>
      </div>
      <span className="text-sm text-[#6b7280]">▾</span>
    </button>
  )
}

function HeroDropdownPanel({ items, activeValue, onSelect, getIcon, panelClassName = '' }) {
  return (
    <div
      className={`absolute left-0 top-[calc(100%+1rem)] z-20 w-full rounded-[2rem] border border-[color:var(--color-stroke)] bg-white p-4 shadow-[0_28px_60px_rgba(0,0,0,0.12)] ${panelClassName}`}
    >
      <div className="space-y-2">
        {items.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onSelect(item)}
            className={`flex w-full items-center gap-4 rounded-[1.35rem] px-4 py-3.5 text-left text-[1.05rem] transition ${
              item === activeValue ? 'bg-[#f8f8f8] text-[#111111]' : 'text-[#111111] hover:bg-[#f8f8f8]'
            }`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f9fafb] text-[#111111]">
              {getIcon(item)}
            </span>
            <span>{item}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default HomePage
