import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getMarketplacePhotographers } from '../lib/photographerDirectory'
import usePageTitle from '../hooks/usePageTitle'

const creatorCompareMeta = {
  'creator-001': {
    availability: 'Weekdays and weekends',
    deliverables: 'Edited photos, Raw photos, Photo album',
    responseTime: 'Within 12 hours',
  },
  'creator-002': {
    availability: 'Morning to evening',
    deliverables: 'Short video, Same-day preview, Edited photos',
    responseTime: 'Within 24 hours',
  },
  'creator-003': {
    availability: 'Family and milestone slots available',
    deliverables: 'Edited photos, Raw photos, Short video',
    responseTime: 'Within 12 hours',
  },
  'creator-004': {
    availability: 'Weekday commercial bookings',
    deliverables: 'Edited photos, Raw photos, Social media-ready photos',
    responseTime: 'Within 24 hours',
  },
  'creator-005': {
    availability: 'Morning and afternoon sessions',
    deliverables: 'Edited photos, Photo album, Social media-ready photos',
    responseTime: 'Within 24 hours',
  },
  'creator-006': {
    availability: 'Premium destination coverage',
    deliverables: 'Edited photos, Short video, Same-day preview',
    responseTime: 'Within 6 hours',
  },
  'creator-007': {
    availability: 'Events and evening coverage',
    deliverables: 'Short video, Edited photos, Same-day preview',
    responseTime: 'Within 24 hours',
  },
  'creator-008': {
    availability: 'Corporate and sports bookings',
    deliverables: 'Edited photos, Raw photos, Same-day preview',
    responseTime: 'Within 24 hours',
  },
  'creator-009': {
    availability: 'Lifestyle and brand campaigns',
    deliverables: 'Edited photos, Short video, Raw photos',
    responseTime: 'Within 12 hours',
  },
}

const creatorSampleImages = {
  'creator-001': [
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=700&q=80',
  ],
  'creator-002': [
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=700&q=80',
  ],
  'creator-003': [
    'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=80',
  ],
  'creator-004': [
    'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=700&q=80',
  ],
  'creator-005': [
    'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=700&q=80',
  ],
  'creator-006': [
    'https://images.unsplash.com/photo-1513278974582-3e1b4a4fa21d?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=700&q=80',
  ],
  'creator-007': [
    'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=700&q=80',
  ],
  'creator-008': [
    'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=700&q=80',
  ],
  'creator-009': [
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=700&q=80',
  ],
}

function CompareShortlistPage() {
  usePageTitle('Compare Shortlist | PhotoMatch')
  const navigate = useNavigate()
  const { currentUser, users, publicPhotographerProfiles, toggleShortlist } = useAuth()
  const [selectedCompareIds, setSelectedCompareIds] = useState([])
  const [compareMessage, setCompareMessage] = useState('')
  const [previewStartById, setPreviewStartById] = useState({})

  const creators = useMemo(
    () => getMarketplacePhotographers(users, publicPhotographerProfiles),
    [publicPhotographerProfiles, users],
  )
  const savedCreators = useMemo(
    () => creators.filter((creator) => currentUser?.shortlistedCreatorIds?.includes(creator.id)),
    [creators, currentUser?.shortlistedCreatorIds],
  )
  const requests = currentUser?.smartMatchRequests || []
  const latestRequestAnswers = requests[0]?.answers || null
  const shortlistKey = useMemo(
    () => savedCreators.map((creator) => creator.id).join('|'),
    [savedCreators],
  )

  const shortlistMatchScoreMap = useMemo(() => buildShortlistMatchScoreMap(requests, creators), [creators, requests])
  const comparedCreators = useMemo(
    () => savedCreators.filter((creator) => selectedCompareIds.includes(creator.id)),
    [savedCreators, selectedCompareIds],
  )

  useEffect(() => {
    setSelectedCompareIds((current) => {
      const validCurrent = current.filter((id) => savedCreators.some((creator) => creator.id === id))
      const nextSelection = validCurrent.length > 0
        ? validCurrent.slice(0, 5)
        : savedCreators.slice(0, 5).map((creator) => creator.id)

      if (
        current.length === nextSelection.length &&
        current.every((value, index) => value === nextSelection[index])
      ) {
        return current
      }

      return nextSelection
    })
  }, [shortlistKey, savedCreators])

  if (!currentUser) {
    return (
      <AccessMessage
        title="Log in to compare your shortlist"
        description="Create or access your client account to compare saved photographers side by side."
        primaryHref="/login?redirect=%2Fcompare-shortlist"
        primaryLabel="Log In"
        secondaryHref="/signup?redirect=%2Fcompare-shortlist"
        secondaryLabel="Create Client Account"
      />
    )
  }

  if (currentUser.role !== 'client') {
    return (
      <AccessMessage
        title="This page is for client accounts"
        description="Photographer accounts should continue in the photographer dashboard instead."
        primaryHref="/photographer-dashboard"
        primaryLabel="Go to Photographer Dashboard"
      />
    )
  }

  function getSavedCreatorProfileImage(creator) {
    const linkedUser = users.find(
      (user) =>
        user.role === 'photographer' &&
        user.profileImageUrl &&
        (user.linkedCreatorId === creator.id || user.name === creator.name),
    )
    return linkedUser?.profileImageUrl || creator.imageUrl
  }

  function buildSavedMessageDefaults(creator) {
    const latestRequest = currentUser?.smartMatchRequests?.[0]?.answers

    return {
      photographerId: creator.id,
      photographerUserId: creator.userId || creator.id,
      photographerName: creator.name,
      photographerImageUrl: getSavedCreatorProfileImage(creator),
      shootType: latestRequest?.photographyType || '',
      location: latestRequest?.locationText || '',
      date: latestRequest?.shootDate || '',
      time: latestRequest?.startTime || '',
      budget: latestRequest?.budget || '',
      message: `Hi ${creator.name}, I would like to learn more about your availability for my shoot.`,
      extraRemarks: latestRequest?.remarks || '',
    }
  }

  function handleSavedPhotographerMessage(creator) {
    navigate('/messages', {
      state: {
        composer: buildSavedMessageDefaults(creator),
      },
    })
  }

  function handleToggleCompareSelection(creatorId) {
    setSelectedCompareIds((current) => {
      if (current.includes(creatorId)) {
        setCompareMessage('')
        return current.filter((id) => id !== creatorId)
      }

      if (current.length >= 5) {
        setCompareMessage('You can compare up to 5 photographers at a time.')
        return current
      }

      setCompareMessage('')
      return [...current, creatorId]
    })
  }

  function handlePreviewSlide(creatorId, direction, totalImages) {
    setPreviewStartById((current) => {
      const currentIndex = current[creatorId] || 0
      const maxStart = Math.max(totalImages - 3, 0)
      const nextIndex = Math.min(Math.max(currentIndex + direction, 0), maxStart)
      return {
        ...current,
        [creatorId]: nextIndex,
      }
    })
  }

  const comparisonRows = comparedCreators.map((creator) =>
    buildComparisonEntry({
      creator,
      matchScoreMap: shortlistMatchScoreMap,
      latestRequestAnswers,
      profileImageUrl: getSavedCreatorProfileImage(creator),
      previewStartIndex: previewStartById[creator.id] || 0,
    }),
  )
  const compareGridClass =
    comparedCreators.length === 2
      ? 'grid gap-5 lg:grid-cols-2'
      : comparedCreators.length === 3
        ? 'grid gap-5 xl:grid-cols-3 lg:grid-cols-2'
        : 'grid gap-5 xl:grid-cols-3 lg:grid-cols-2'

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">Client Tools</p>
          <h1 className="mt-5 font-display text-6xl leading-none text-ink sm:text-7xl">Compare Shortlist</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-soft-ink">
            Compare your saved photographers side by side before you message or book.
          </p>
        </div>
        <Link
          to="/dashboard"
          className="inline-flex rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
        >
          Back to Dashboard
        </Link>
      </div>

      <section className="mt-10 rounded-[2.2rem] border border-[color:var(--color-stroke)] bg-white/78 p-7 shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="font-display text-4xl leading-none text-ink">Selected Photographers</h2>
            <p className="mt-4 text-sm leading-7 text-soft-ink">
              For the clearest comparison, choose 2-3 photographers. You can compare up to 5. Your saved shortlist stays unchanged until you remove someone.
            </p>
          </div>
          <div className="rounded-full bg-sand px-5 py-3 text-sm font-semibold text-ink">
            {selectedCompareIds.length} selected
          </div>
        </div>

        {savedCreators.length === 0 ? (
          <div className="mt-6">
            <EmptyState text="No saved photographers yet. Save photographers as you browse, then compare them here." />
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {savedCreators.map((creator) => (
              <div
                key={creator.id}
                className="flex flex-col gap-4 rounded-[1.5rem] border border-[color:var(--color-stroke)] bg-white px-4 py-4 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex items-center gap-4">
                  <input
                    type="checkbox"
                    checked={selectedCompareIds.includes(creator.id)}
                    onChange={() => handleToggleCompareSelection(creator.id)}
                    className="h-4 w-4 rounded border-[color:var(--color-stroke)] text-olive focus:ring-olive"
                  />
                  <img
                    src={getSavedCreatorProfileImage(creator)}
                    alt={creator.name}
                    className="h-14 w-14 rounded-full object-cover shadow-[0_10px_24px_rgba(43,36,31,0.12)]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-ink">{creator.name}</p>
                    <p className="mt-1 text-sm text-soft-ink">{creator.location}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 text-sm text-soft-ink">
                  <span className="rounded-full border border-[color:var(--color-stroke)] bg-[#fffdf9] px-3 py-2">
                    Match score: {shortlistMatchScoreMap[creator.id] || 'N/A'}
                  </span>
                  <span className="rounded-full border border-[color:var(--color-stroke)] bg-[#fffdf9] px-3 py-2">
                    Starting from S${creator.startingPrice}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {savedCreators.length < 2 ? (
          <p className="mt-5 text-sm font-semibold text-soft-ink">Select at least 2 photographers to compare.</p>
        ) : null}

        {compareMessage ? <p className="mt-5 text-sm font-semibold text-olive">{compareMessage}</p> : null}
      </section>

      {savedCreators.length >= 2 ? (
        <section className="mt-8 rounded-[2.2rem] border border-[color:var(--color-stroke)] bg-white/78 p-7 shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
          <h2 className="font-display text-4xl leading-none text-ink">Comparison</h2>
          <p className="mt-4 text-sm leading-7 text-soft-ink">
            Compare your selected photographers card by card so the key details are easier to scan.
          </p>

          {comparedCreators.length < 2 ? (
            <div className="mt-6">
              <EmptyState text="Select at least 2 photographers to compare." />
            </div>
          ) : (
            <div className={`mt-6 ${compareGridClass}`}>
              {comparisonRows.map((row) => (
                <article
                  key={row.id}
                  className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white px-5 py-6 shadow-[0_16px_40px_rgba(73,56,37,0.08)]"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={row.profileImageUrl}
                      alt={row.name}
                      className="h-20 w-20 rounded-full object-cover shadow-[0_12px_24px_rgba(43,36,31,0.12)]"
                    />
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Photographer</p>
                      <h3 className="mt-2 font-display text-3xl leading-none text-ink">{row.name}</h3>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3 rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] p-4 text-sm text-soft-ink">
                    <ComparisonLine label="Match score" value={row.matchScore} />
                    <ComparisonLine label="Specialty" value={row.specialty} />
                    <ComparisonLine label="Price range" value={row.priceRange} />
                    <ComparisonLine label="Availability" value={row.availability} />
                    <ComparisonLine label="Rating" value={row.rating} />
                    <ComparisonLine label="Style" value={row.style} />
                    <ComparisonLine label="Deliverables" value={row.deliverables} />
                  </div>

                  <div className="mt-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Style Preview</p>
                        <p className="mt-2 text-sm leading-6 text-soft-ink">
                          Compare how each photographer frames colour, mood, and composition before you choose.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handlePreviewSlide(row.id, -1, row.sampleImages.length)}
                          disabled={row.previewStartIndex === 0}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-lg font-semibold text-ink transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePreviewSlide(row.id, 1, row.sampleImages.length)}
                          disabled={row.previewStartIndex >= row.sampleImages.length - 3}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-lg font-semibold text-ink transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          →
                        </button>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      {row.visibleSampleImages.map((image, index) => (
                        <img
                          key={`${row.id}-sample-${row.previewStartIndex + index}`}
                          src={image}
                          alt={`${row.name} sample ${row.previewStartIndex + index + 1}`}
                          className="aspect-[4/5] w-full rounded-[1.2rem] object-cover shadow-[0_10px_24px_rgba(43,36,31,0.1)]"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 grid gap-2 sm:grid-cols-2">
                    <Link
                      to={`/photographers/${row.id}`}
                      className="rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-center text-sm font-semibold text-ink transition hover:bg-sand"
                    >
                      View Profile
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleSavedPhotographerMessage(row.creator)}
                      className="rounded-full bg-olive px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#46523f]"
                    >
                      Message
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleShortlist(row.id)}
                      className="rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-sand"
                    >
                      Remove from Shortlist
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : null}
    </div>
  )
}

function ComparisonLine({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[color:var(--color-stroke)] pb-3 last:border-b-0 last:pb-0">
      <span className="font-semibold text-ink">{label}</span>
      <span className="max-w-[62%] text-right">{value}</span>
    </div>
  )
}

function buildShortlistMatchScoreMap(requests, creators) {
  const scoreMap = {}

  requests.forEach((request) => {
    const matches = buildMatchesForCompare(request.answers || {}, creators)
    matches.forEach((match) => {
      if (scoreMap[match.id] == null) {
        scoreMap[match.id] = match.matchScore
      }
    })
  })

  return scoreMap
}

function buildMatchesForCompare(answers, creators) {
  return creators
    .map((creator) => {
      const typeScore = getTypeScore(answers.photographyType, creator)
      const locationResult = getLocationScore(answers, creator)
      const budgetScore = getBudgetScore(answers.budget, creator.startingPrice)
      const styleScore = getStyleScore(answers.style, creator.styles)
      const deliverablesScore = getDeliverablesScore(answers.deliverables || [], creator)
      const scheduleResult = getScheduleScore(answers, creator)
      const ratingScore = creator.rating

      const rawScore =
        typeScore +
        locationResult.score +
        budgetScore +
        styleScore +
        deliverablesScore +
        scheduleResult.score +
        ratingScore

      return {
        id: creator.id,
        matchScore: `${Math.round((rawScore / 99) * 100)}%`,
      }
    })
    .sort(
      (first, second) =>
        Number(second.matchScore.replace('%', '')) - Number(first.matchScore.replace('%', '')),
    )
    .slice(0, 5)
}

function buildComparisonEntry({ creator, matchScoreMap, latestRequestAnswers, profileImageUrl, previewStartIndex = 0 }) {
  const sampleImages = creator.portfolioSamples?.slice(0, 6) || [profileImageUrl, profileImageUrl, profileImageUrl]
  const deliverables = creator.supportedDeliverables?.join(', ') || 'Not provided'

  return {
    id: creator.id,
    creator,
    name: creator.name,
    serviceType: creator.serviceType,
    profileImageUrl,
    matchScore: matchScoreMap[creator.id] || 'N/A',
    specialty: creator.eventCategories?.join(', ') || 'Not provided',
    priceRange: formatEstimatedPriceRange(creator.startingPrice, creator.serviceType),
    rating: creator.rating ? `${creator.rating.toFixed(1)} / 5` : 'Not provided',
    availability: 'Availability to be confirmed',
    style: creator.styles?.join(', ') || 'Not provided',
    deliverables,
    sampleImages,
    previewStartIndex,
    visibleSampleImages: sampleImages.slice(previewStartIndex, previewStartIndex + 3),
  }
}

function formatEstimatedPriceRange(startingPrice, serviceType) {
  if (!startingPrice) {
    return 'Not provided'
  }

  const rangeBoost =
    serviceType === 'Photo + Video' ? 500 : serviceType === 'Videography' ? 420 : 320
  return `S$${startingPrice} - S$${startingPrice + rangeBoost}`
}

function getTypeScore(userType, creator) {
  if (!userType || userType === 'Other') {
    return 14
  }

  const categoryMap = {
    Wedding: ['Weddings & Couples'],
    Graduation: ['Family & Personal Milestones', 'Portraits & Personal Branding'],
    Birthday: ['Family & Personal Milestones', 'Social & Cultural Events'],
    'Corporate Event': ['Corporate & Business Events'],
    Portrait: ['Portraits & Personal Branding'],
    Product: ['Commercial & Brand'],
    Food: ['Commercial & Brand', 'Travel & Lifestyle'],
    Family: ['Family & Personal Milestones'],
    'Real Estate': ['Commercial & Brand'],
  }

  const targetCategories = categoryMap[userType] || []
  const matchesCategory = creator.eventCategories.some((category) =>
    targetCategories.includes(category),
  )

  if (matchesCategory) {
    return 28
  }

  if (creator.serviceType === 'Photo + Video') {
    return 12
  }

  return 4
}

function getLocationScore(answers, creator) {
  if (answers.locationCoords) {
    const distanceKm = calculateDistanceKm(
      answers.locationCoords.lat,
      answers.locationCoords.lng,
      creator.lat,
      creator.lng,
    )

    if (distanceKm <= 20) {
      return { score: 18 }
    }

    if (distanceKm <= 80) {
      return { score: 14 }
    }

    if (distanceKm <= 250) {
      return { score: 9 }
    }

    return { score: 4 }
  }

  const normalizedLocation = (answers.locationText || '').toLowerCase()
  const normalizedCreatorLocation = creator.location.toLowerCase()

  if (!normalizedLocation) {
    return { score: 8 }
  }

  if (
    normalizedCreatorLocation.includes(normalizedLocation) ||
    normalizedLocation.includes(normalizedCreatorLocation)
  ) {
    return { score: 18 }
  }

  return { score: 5 }
}

function getBudgetScore(budgetLabel, startingPrice) {
  const budgetCaps = {
    'Below $100': 100,
    '$100 - $300': 300,
    '$300 - $600': 600,
    '$600 - $1000': 1000,
    'Above $1000': 3000,
    'Not sure yet': null,
  }

  const cap = budgetCaps[budgetLabel]

  if (cap === null || cap === undefined) {
    return 11
  }

  if (startingPrice <= cap) {
    return 16
  }

  if (startingPrice - cap <= 180) {
    return 9
  }

  return 3
}

function getStyleScore(styleLabel, creatorStyles) {
  if (!styleLabel || styleLabel === 'Not sure') {
    return 9
  }

  const styleMap = {
    Natural: ['Light and airy', 'Classic and timeless'],
    Candid: ['Candid storytelling'],
    Cinematic: ['Editorial and cinematic'],
    Luxury: ['Editorial and cinematic', 'Classic and timeless'],
    Minimalist: ['Classic and timeless'],
    Colorful: ['Vibrant and energetic', 'Light and airy'],
    Professional: ['Classic and timeless', 'Editorial and cinematic'],
    Moody: ['Editorial and cinematic'],
  }

  const targetStyles = styleMap[styleLabel] || []
  const matches = creatorStyles.some((style) => targetStyles.includes(style))

  return matches ? 15 : 4
}

function getDeliverablesScore(deliverables, creator) {
  if (!deliverables.length || deliverables.includes('Not sure')) {
    return 9
  }

  const supportedDeliverables = creator.supportedDeliverables || []
  let score = 0

  deliverables.forEach((deliverable) => {
    if (supportedDeliverables.includes(deliverable)) {
      score += 4
    } else if (deliverable === 'Short video' && creator.serviceType !== 'Photography') {
      score += 3
    } else if (deliverable !== 'Short video' && creator.serviceType !== 'Videography') {
      score += 2
    }
  })

  return Math.min(score, 15)
}

function getScheduleScore(answers, creator) {
  if (answers.isFlexible) {
    return { score: 10 }
  }

  const availability = `${(creator.availabilityDays || []).join(' ')} ${(creator.timeSlots || []).join(' ')}`
  const timeSlot = getTimeSlot(answers.startTime)
  const dayType = getDayType(answers.shootDate)
  const normalizedAvailability = availability.toLowerCase()

  const matchesDay =
    normalizedAvailability.includes('weekday') ||
    normalizedAvailability.includes('weekend') ||
    normalizedAvailability.includes(dayType.slice(0, -1))
  const matchesTime =
    normalizedAvailability.includes(timeSlot) ||
    normalizedAvailability.includes('morning to evening')

  if (matchesDay && matchesTime) {
    return { score: 10 }
  }

  if (matchesDay || matchesTime) {
    return { score: 6 }
  }

  return { score: 3 }
}

function getDayType(dateString) {
  if (!dateString) {
    return 'weekdays'
  }

  const day = new Date(dateString).getDay()
  return day === 0 || day === 6 ? 'weekends' : 'weekdays'
}

function getTimeSlot(timeString) {
  if (!timeString) {
    return 'afternoon'
  }

  const hour = Number(String(timeString).split(':')[0])

  if (hour < 12) {
    return 'morning'
  }

  if (hour < 17) {
    return 'afternoon'
  }

  return 'evening'
}

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const toRadians = (value) => (value * Math.PI) / 180
  const earthRadiusKm = 6371
  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return earthRadiusKm * c
}

function EmptyState({ text }) {
  return <p className="rounded-[1.5rem] bg-sand/60 px-4 py-4 text-sm leading-7 text-soft-ink">{text}</p>
}

function AccessMessage({ title, description, primaryHref, primaryLabel, secondaryHref, secondaryLabel }) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 lg:px-10">
      <div className="rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-white/78 p-8 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-10">
        <h1 className="font-display text-5xl leading-none text-ink">{title}</h1>
        <p className="mt-5 text-base leading-8 text-soft-ink">{description}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={primaryHref} className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]">{primaryLabel}</Link>
          {secondaryHref ? <Link to={secondaryHref} className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand">{secondaryLabel}</Link> : null}
        </div>
      </div>
    </div>
  )
}

export default CompareShortlistPage
