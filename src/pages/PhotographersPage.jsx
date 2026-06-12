import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import SectionHeading from '../components/SectionHeading'
import { getMarketplacePhotographers } from '../lib/photographerDirectory'
import { getPhotographerPublicProfile } from '../lib/photographerProfiles'
import usePageTitle from '../hooks/usePageTitle'

const serviceTypes = ['All services', 'Photography', 'Videography', 'Photo + Video']
const budgetOptions = [
  { label: 'Any budget', value: 'all' },
  { label: 'Up to S$800', value: '800' },
  { label: 'Up to S$1,200', value: '1200' },
  { label: 'Up to S$1,600', value: '1600' },
]
const PHOTOGRAPHERS_PER_PAGE = 9

function PhotographersPage() {
  usePageTitle('Photographers | PhotoMatch')
  const navigate = useNavigate()
  const {
    currentUser,
    openAuthPrompt,
    toggleShortlist,
    users,
    publicPhotographerProfiles,
    isPublicPhotographerProfilesLoaded,
  } = useAuth()
  const creators = useMemo(
    () => getMarketplacePhotographers(users, publicPhotographerProfiles),
    [publicPhotographerProfiles, users],
  )

  const [filters, setFilters] = useState({
    keyword: '',
    serviceType: 'All services',
    eventCategory: 'All categories',
    location: 'All locations',
    budget: 'all',
    style: 'All styles',
  })
  const [currentPage, setCurrentPage] = useState(1)
  const eventCategoryOptions = useMemo(
    () => ['All categories', ...new Set(creators.flatMap((creator) => creator.eventCategories || []))],
    [creators],
  )
  const locationOptions = useMemo(
    () => ['All locations', ...new Set(creators.map((creator) => creator.location).filter(Boolean))],
    [creators],
  )
  const styleOptions = useMemo(
    () => ['All styles', ...new Set(creators.flatMap((creator) => creator.styles || []))],
    [creators],
  )

  const rankedCreators = useMemo(() => {
    const normalizedKeyword = filters.keyword.trim().toLowerCase()

    return creators
      .filter((creator) =>
        filters.serviceType === 'All services' ? true : creator.serviceType === filters.serviceType,
      )
      .map((creator) => {
        const profile = getPhotographerPublicProfile(creator, users)
        let score = 0

        const nameMatchesKeyword = normalizedKeyword
          ? creator.name.toLowerCase().includes(normalizedKeyword)
          : false

        const eventMatchesKeyword = normalizedKeyword
          ? creator.eventCategories.some((category) =>
              category.toLowerCase().includes(normalizedKeyword),
            )
          : false

        const selectedEventMatches =
          filters.eventCategory !== 'All categories' &&
          creator.eventCategories.includes(filters.eventCategory)

        if (nameMatchesKeyword || eventMatchesKeyword || selectedEventMatches) {
          score += 35
        }

        if (filters.location !== 'All locations' && creator.location === filters.location) {
          score += 25
        }

        if (filters.budget !== 'all' && Number(filters.budget) >= creator.startingPrice) {
          score += 20
        }

        if (filters.style !== 'All styles' && creator.styles.includes(filters.style)) {
          score += 15
        }

        score += creator.rating

        return {
          ...creator,
          ...profile,
          matchScore: score,
        }
      })
      .sort((first, second) => second.matchScore - first.matchScore)
  }, [filters, publicPhotographerProfiles, users])

  useEffect(() => {
    setCurrentPage(1)
  }, [filters])

  const totalPages = Math.max(1, Math.ceil(rankedCreators.length / PHOTOGRAPHERS_PER_PAGE))
  const activePage = Math.min(currentPage, totalPages)
  const paginatedCreators = useMemo(() => {
    const startIndex = (activePage - 1) * PHOTOGRAPHERS_PER_PAGE
    return rankedCreators.slice(startIndex, startIndex + PHOTOGRAPHERS_PER_PAGE)
  }, [activePage, rankedCreators])

  function updateFilter(name, value) {
    setFilters((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function openMessagePrompt(redirectTo) {
    openAuthPrompt({
      title: 'Create an account to message photographers',
      description:
        'Sign up to message photographers, save your favourites, and manage your conversations in one place.',
      redirectTo,
    })
  }

  function getMessageDefaults(creator) {
    const latestRequest = currentUser?.smartMatchRequests?.[0]?.answers

    return {
      photographerId: creator.id,
      photographerUserId: creator.userId || creator.id,
      photographerName: creator.name,
      photographerImageUrl: creator.profilePhoto,
      shootType: latestRequest?.photographyType || filters.eventCategory || '',
      location: latestRequest?.locationText || (filters.location !== 'All locations' ? filters.location : ''),
      date: latestRequest?.shootDate || '',
      time: latestRequest?.startTime || '',
      budget:
        latestRequest?.budget || budgetOptions.find((option) => option.value === filters.budget)?.label || '',
      message: `Hi ${creator.name}, I would like to learn more about your availability for my shoot.`,
      extraRemarks: latestRequest?.remarks || '',
    }
  }


  function handleMessage(creator) {
    if (!currentUser || currentUser.role !== 'client') {
      openMessagePrompt(`/photographers/${creator.id}`)
      return
    }

    navigate('/messages', {
      state: {
        composer: getMessageDefaults(creator),
      },
    })
  }


  function handleSave(creator) {
    if (!currentUser || currentUser.role !== 'client') {
      openMessagePrompt(`/photographers/${creator.id}`)
      return
    }

    toggleShortlist(creator.id)
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <SectionHeading
        eyebrow="Find Creators"
        title="Browse photographers and videographers who match your event, style, and budget."
        description="Use the filters to narrow down the PhotoMatch marketplace and send a message when you find a creator that fits your event."
      />

      <section className="mt-10 rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-white/70 p-6 shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-8">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <FilterField label="Keyword Search">
            <input
              type="text"
              value={filters.keyword}
              onChange={(event) => updateFilter('keyword', event.target.value)}
              placeholder="Search by creator name or event"
              className={inputClassName}
            />
          </FilterField>

          <FilterField label="Service Type">
            <select
              value={filters.serviceType}
              onChange={(event) => updateFilter('serviceType', event.target.value)}
              className={selectClassName}
            >
              {serviceTypes.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Event Category">
            <select
              value={filters.eventCategory}
              onChange={(event) => updateFilter('eventCategory', event.target.value)}
              className={selectClassName}
            >
              {eventCategoryOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Location">
            <select
              value={filters.location}
              onChange={(event) => updateFilter('location', event.target.value)}
              className={selectClassName}
            >
              {locationOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Budget">
            <select
              value={filters.budget}
              onChange={(event) => updateFilter('budget', event.target.value)}
              className={selectClassName}
            >
              {budgetOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Style">
            <select
              value={filters.style}
              onChange={(event) => updateFilter('style', event.target.value)}
              className={selectClassName}
            >
              {styleOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </FilterField>
        </div>
      </section>

      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm font-medium text-soft-ink">
          Showing <span className="font-semibold text-ink">{isPublicPhotographerProfilesLoaded ? rankedCreators.length : 0}</span> photographers
        </p>
      </div>

      {!isPublicPhotographerProfilesLoaded ? (
        <div className="mt-8 rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/75 p-8 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
          <p className="font-display text-4xl text-ink">Loading photographers...</p>
          <p className="mt-3 text-sm leading-7 text-soft-ink sm:text-base">
            Fetching the latest public photographer profiles.
          </p>
        </div>
      ) : (
        <section className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {paginatedCreators.map((creator) => (
            <PhotographerBrowseCard
              key={creator.id}
              creator={creator}
              isSaved={Boolean(currentUser?.shortlistedCreatorIds?.includes(creator.id))}
              onMessage={() => handleMessage(creator)}
              onSave={() => handleSave(creator)}
            />
          ))}
        </section>
      )}

      {isPublicPhotographerProfilesLoaded && rankedCreators.length === 0 ? (
        <div className="mt-8 rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/75 p-8 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
          <p className="font-display text-4xl text-ink">No creators matched these filters.</p>
          <p className="mt-3 text-sm leading-7 text-soft-ink sm:text-base">
            Try widening your budget or searching for a broader event keyword.
          </p>
        </div>
      ) : null}

      {isPublicPhotographerProfilesLoaded && rankedCreators.length > PHOTOGRAPHERS_PER_PAGE ? (
        <div className="mt-8 flex justify-end">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={activePage === 1}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-45"
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, index) => {
              const pageNumber = index + 1
              const isActive = pageNumber === activePage

              return (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => setCurrentPage(pageNumber)}
                  className={`inline-flex h-11 min-w-11 items-center justify-center rounded-full px-4 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-olive text-white'
                      : 'border border-[color:var(--color-stroke)] bg-white text-ink hover:bg-sand'
                  }`}
                >
                  {pageNumber}
                </button>
              )
            })}

            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
              disabled={activePage === totalPages}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-45"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function PhotographerBrowseCard({ creator, isSaved, onMessage, onSave }) {
  const previewStartingPrice = creator.startingPrice > 0 ? `S$ ${creator.startingPrice.toLocaleString()}` : 'Not provided'
  const visibleTags = creator.eventCategories.slice(0, 3)

  return (
    <article className="overflow-hidden rounded-[2.1rem] border border-[color:var(--color-stroke)] bg-white/78 shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
      <img
        src={creator.coverPhoto || creator.profilePhoto}
        alt={creator.name}
        className="h-52 w-full bg-[var(--color-surface)] object-cover object-center"
      />

      <div className="px-6 pb-6 sm:px-7 sm:pb-7">
        <div className="flex items-start justify-between gap-4">
          <img
            src={creator.profilePhoto}
            alt={creator.name}
            className="-mt-16 h-32 w-32 rounded-full border-4 border-white object-cover shadow-[0_14px_30px_rgba(43,39,35,0.12)]"
          />
          <div className="mt-5 rounded-[1.4rem] bg-[var(--color-surface)] px-4 py-3">
            <div className="flex items-center gap-1 text-[#f47d7d]">
              <StarRating rating={creator.rating} />
            </div>
            <p className="mt-2 text-sm font-semibold text-ink">{creator.rating.toFixed(1)}/5</p>
          </div>
        </div>

        <h2 className="mt-4 font-display text-4xl leading-none text-ink">{creator.name}</h2>
        <p className="mt-3 text-sm font-semibold uppercase tracking-[0.18em] text-[#6366f1]">
          {creator.tagline || `${creator.serviceType} Photographer`}
        </p>
        <p className="mt-3 text-sm text-soft-ink sm:text-base">{creator.location}</p>
        {creator.languages ? (
          <p className="mt-3 text-sm text-soft-ink">
            <span className="font-semibold text-ink">Languages:</span> {creator.languages}
          </p>
        ) : null}
        <p className="mt-4 text-sm font-semibold text-ink">Starting from {previewStartingPrice}</p>

        {visibleTags.length ? (
          <div className="mt-5 flex flex-wrap gap-2">
            {visibleTags.map((category) => (
              <span
                key={category}
                className="rounded-full bg-[#eef0ff] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#4f46e5]"
              >
                {category}
              </span>
            ))}
          </div>
        ) : null}

        {creator.minimumBookingNotice ? (
          <p className="mt-5 text-sm font-semibold text-ink">Minimum booking notice: {creator.minimumBookingNotice}</p>
        ) : null}

        {creator.instagram || creator.website ? (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {creator.instagram ? (
              <a
                href={normalizeExternalUrl(creator.instagram)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-[#4f46e5] transition hover:bg-[#eef0ff]"
                aria-label={`Open ${creator.name} Instagram`}
                title="Instagram"
              >
                <InstagramIcon />
              </a>
            ) : null}
            {creator.website ? (
              <a
                href={normalizeExternalUrl(creator.website)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-[#4f46e5] transition hover:bg-[#eef0ff]"
                aria-label={`Open ${creator.name} website`}
                title="Website"
              >
                <WebsiteIcon />
              </a>
            ) : null}
          </div>
        ) : null}

        <p className="mt-5 text-base leading-7 text-soft-ink">
          {buildCardSummary(creator)}
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link
            to={`/photographers/${creator.id}`}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-3 text-center text-sm font-semibold text-ink transition hover:bg-sand"
          >
            View Profile
          </Link>
          <button
            type="button"
            onClick={onMessage}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-olive px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#46523f]"
          >
            Message
          </button>
          <button
            type="button"
            onClick={onSave}
            className={`sm:col-span-2 inline-flex min-h-12 items-center justify-center rounded-full px-5 py-3 text-center text-sm font-semibold transition ${
              isSaved
                ? 'bg-[#2b241f] text-white'
                : 'border border-[color:var(--color-stroke)] bg-white text-ink hover:bg-sand'
            }`}
          >
            {isSaved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </article>
  )
}

function buildCardSummary(creator) {
  if (creator.yearsExperience && creator.eventCategories.length) {
    return `${creator.yearsExperience} years of experience in shooting ${creator.eventCategories[0].toLowerCase()}.`
  }

  if (creator.bio) {
    return creator.bio
  }

  return 'Public profile details will appear here as this photographer completes their profile.'
}

function normalizeExternalUrl(url) {
  if (!url) {
    return ''
  }

  const trimmedUrl = url.trim()

  if (!trimmedUrl) {
    return ''
  }

  if (/^https?:\/\//i.test(trimmedUrl)) {
    return trimmedUrl
  }

  return `https://${trimmedUrl}`
}

function FilterField({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-soft-ink">{label}</span>
      {children}
    </label>
  )
}

function StarRating({ rating }) {
  const roundedRating = Math.round(rating * 2) / 2
  const fullStars = Math.floor(roundedRating)
  const hasHalfStar = roundedRating % 1 !== 0
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)

  return (
    <>
      {Array.from({ length: fullStars }).map((_, index) => (
        <StarIcon key={'full-' + index} />
      ))}
      {hasHalfStar ? <HalfStarIcon /> : null}
      {Array.from({ length: emptyStars }).map((_, index) => (
        <StarIcon key={'empty-' + index} className="opacity-20" />
      ))}
    </>
  )
}

function StarIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={'h-4 w-4 fill-current ' + className} aria-hidden="true">
      <path d="M12 2.9l2.82 5.72 6.31.92-4.56 4.44 1.08 6.28L12 17.3l-5.65 2.96 1.08-6.28L2.87 9.54l6.31-.92L12 2.9z" />
    </svg>
  )
}

function HalfStarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <defs>
        <linearGradient id="photographers-half-star-fill">
          <stop offset="50%" stopColor="currentColor" />
          <stop offset="50%" stopColor="currentColor" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path
        fill="url(#photographers-half-star-fill)"
        d="M12 2.9l2.82 5.72 6.31.92-4.56 4.44 1.08 6.28L12 17.3l-5.65 2.96 1.08-6.28L2.87 9.54l6.31-.92L12 2.9z"
      />
    </svg>
  )
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function WebsiteIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.8 12h16.4" />
      <path d="M12 3.8c2.6 2.3 4.1 5.2 4.1 8.2s-1.5 5.9-4.1 8.2c-2.6-2.3-4.1-5.2-4.1-8.2s1.5-5.9 4.1-8.2z" />
    </svg>
  )
}

const selectClassName =
  'w-full rounded-full border border-[color:var(--color-border-strong)] bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-black'

const inputClassName =
  'w-full rounded-full border border-[color:var(--color-border-strong)] bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-black'

export default PhotographersPage
