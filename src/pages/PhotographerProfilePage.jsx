import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { findMarketplacePhotographer } from '../lib/photographerDirectory'
import { fetchPortfolioImagesByPhotographer } from '../lib/portfolioImages'
import { getPhotographerPublicProfile } from '../lib/photographerProfiles'
import usePageTitle from '../hooks/usePageTitle'

function PhotographerProfilePage() {
  const navigate = useNavigate()
  const { creatorId } = useParams()
  const { currentUser, openAuthPrompt, toggleShortlist, users, publicPhotographerProfiles } = useAuth()
  const creator = findMarketplacePhotographer(users, creatorId, publicPhotographerProfiles)
  const profile = creator ? getPhotographerPublicProfile(creator, users) : null
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(new Date()))
  const [portfolioRows, setPortfolioRows] = useState([])
  const publicPackages = [...(profile?.linkedUser?.photographerPackages || [])]
    .filter((item) => item.isVisible)
    .sort((first, second) => (first.displayOrder || 0) - (second.displayOrder || 0))
  const portfolioImages = useMemo(() => buildPublicPortfolioImages(creator, profile, portfolioRows), [creator, profile, portfolioRows])
  const availabilityDays = useMemo(() => buildCalendarDays(visibleMonth), [visibleMonth])
  const blockedDates = Array.isArray(profile?.blockedDates) ? profile.blockedDates : []
  const bookedDates = Array.isArray(profile?.bookedDates) ? profile.bookedDates : []
  const portfolioFilters = useMemo(
    () => ['All', ...profile.specialties.slice(0, 4)],
    [profile?.specialties],
  )
  const monthLabel = visibleMonth.toLocaleDateString('en-SG', {
    month: 'long',
    year: 'numeric',
  })

  usePageTitle(profile ? `${profile.name} | PhotoMatch` : 'Photographer Profile | PhotoMatch')

  useEffect(() => {
    let isCancelled = false

    async function loadPortfolioRows() {
      const photographerId = creator?.userId || creator?.id

      if (!photographerId) {
        if (!isCancelled) {
          setPortfolioRows([])
        }
        return
      }

      try {
        const images = await fetchPortfolioImagesByPhotographer(photographerId)

        if (!isCancelled) {
          setPortfolioRows(groupPortfolioImagesByEventType(images, profile?.name || creator?.name || 'Photographer'))
        }
      } catch {
        if (!isCancelled) {
          setPortfolioRows([])
        }
      }
    }

    void loadPortfolioRows()

    return () => {
      isCancelled = true
    }
  }, [creator?.id, creator?.name, creator?.userId, profile?.name])

  if (!creator) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16 lg:px-10">
        <p className="font-display text-5xl text-ink">Creator not found.</p>
      </div>
    )
  }

  const isSaved = currentUser?.shortlistedCreatorIds?.includes(creator.id)
  function openMessagePrompt() {
    openAuthPrompt({
      title: 'Create an account to message photographers',
      description:
        'Sign up to message photographers, save your favourites, and manage your conversations in one place.',
      redirectTo: `/photographers/${creator.id}`,
    })
  }

  function getMessageDefaults() {
    const latestRequest = currentUser?.smartMatchRequests?.[0]?.answers

    return {
      photographerId: creator.id,
      photographerUserId: creator.userId || creator.id,
      photographerName: profile.name,
      photographerImageUrl: profile.profilePhoto,
      shootType: latestRequest?.photographyType || profile.specialties[0] || '',
      location: latestRequest?.locationText || '',
      date: latestRequest?.shootDate || '',
      time: latestRequest?.startTime || '',
      budget: latestRequest?.budget || '',
      message: `Hi ${profile.name}, I would like to learn more about your availability and pricing for my shoot.`,
      extraRemarks: latestRequest?.remarks || '',
    }
  }


  function getPackageMessageDefaults(packageItem) {
    return {
      photographerId: creator.id,
      photographerUserId: creator.userId || creator.id,
      photographerName: profile.name,
      photographerImageUrl: profile.profilePhoto,
      message: buildRequestQuoteTemplate(profile.name, packageItem.packageName),
    }
  }

  function handleMessage() {
    if (!currentUser || currentUser.role !== 'client') {
      openMessagePrompt()
      return
    }

    navigate('/messages', {
      state: {
        composer: getMessageDefaults(),
      },
    })
  }

  function handlePackageMessage(packageItem) {
    if (!currentUser || currentUser.role !== 'client') {
      openMessagePrompt()
      return
    }

    navigate('/messages', {
      state: {
        composer: getPackageMessageDefaults(packageItem),
      },
    })
  }

  function handleSave() {
    if (!currentUser || currentUser.role !== 'client') {
      openMessagePrompt()
      return
    }

    toggleShortlist(creator.id)
  }

  function changeMonth(direction) {
    setVisibleMonth((current) => addMonths(current, direction))
  }

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10 lg:px-10">
      <section className="rounded-[2rem] border border-[#ece6df] bg-white px-4 py-4 shadow-[0_18px_48px_rgba(73,56,37,0.06)] sm:px-5 sm:py-5">
        <div className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
          <div className="overflow-hidden rounded-[2rem] border border-[#ece6df] bg-[#faf8f5]">
            <img src={profile.coverPhoto} alt={profile.name} className="h-[22rem] w-full object-cover sm:h-[27rem]" />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#7d7467]">{creator.serviceType}</p>
            <h1 className="mt-3 font-display text-[3rem] leading-[0.95] text-[#111111] sm:text-[3.8rem]">
              {profile.name}
            </h1>
            <p className="mt-4 text-[1.35rem] font-semibold text-[#2d2a26]">{profile.tagline}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#6b655d]">
              <span className="inline-flex items-center gap-2">
                <PinIcon />
                {profile.location}
              </span>
              <span className="text-[#d8d1c8]">•</span>
              <span>{buildExperienceLabel(profile)}</span>
            </div>

            <div className="mt-6 grid gap-3 rounded-[1.6rem] border border-[#ece6df] bg-[#fffdfa] p-4 shadow-[0_10px_28px_rgba(73,56,37,0.04)] sm:grid-cols-2">
              <Detail label="Starting price" value={`S$ ${profile.startingPrice.toLocaleString()}`} icon={<MoneyIcon />} />
              <Detail label="Rating" value={buildRatingLabel(profile)} icon={<StarOutlineIcon />} />
              <Detail label="Specialties" value={profile.specialties.join(', ')} icon={<SparklesIcon />} />
              <Detail label="Style" value={profile.styles.join(', ')} icon={<StyleIcon />} />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <button
                onClick={handleMessage}
                type="button"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#111111] px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-black"
              >
                Message
              </button>
              <button
                onClick={handleSave}
                type="button"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#ddd5cb] bg-white px-5 py-2.5 text-center text-sm font-semibold text-[#111111] transition hover:bg-[#faf7f2]"
              >
                <HeartOutlineIcon />
                {isSaved ? 'Saved' : 'Save'}
              </button>
              <Link
                to="/photographers"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#ddd5cb] bg-white px-5 py-2.5 text-center text-sm font-semibold text-[#111111] transition hover:bg-[#faf7f2]"
              >
                <BackArrowIcon />
                Back to Browse
              </Link>
            </div>
          </div>
        </div>
      </section>

      {portfolioImages.length ? (
        <section className="mt-5 rounded-[2rem] border border-[#ece6df] bg-white px-4 py-4 shadow-[0_18px_48px_rgba(73,56,37,0.06)] sm:px-5 sm:py-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-display text-[2rem] leading-none text-[#111111]">Portfolio</h2>
              <p className="mt-1 text-sm text-[#6b655d]">Recent work by {firstName(profile.name)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {portfolioFilters.map((filter, index) => (
                <span
                  key={filter}
                  className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
                    index === 0
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-[#e6dfd6] bg-white text-[#6b655d]'
                  }`}
                >
                  {filter}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 columns-1 gap-4 sm:columns-2 xl:columns-4">
            {portfolioImages.map((image, index) => (
              <figure
                key={`${image}-${index}`}
                className="mb-4 break-inside-avoid overflow-hidden rounded-[1.2rem] border border-[#ece6df] shadow-[0_10px_26px_rgba(73,56,37,0.08)]"
              >
                <img
                  src={image}
                  alt={`${profile.name} portfolio sample ${index + 1}`}
                  className="w-full object-cover"
                  loading="lazy"
                />
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      {publicPackages.length ? (
        <section className="mt-5 rounded-[2rem] border border-[#ece6df] bg-white px-4 py-4 shadow-[0_18px_48px_rgba(73,56,37,0.06)] sm:px-5 sm:py-5">
          <div className="flex flex-col gap-3">
            <h2 className="font-display text-[2rem] leading-none text-[#111111]">Packages & Pricing</h2>
            <p className="text-sm text-[#6b655d]">Simple, transparent packages for different shoot needs.</p>
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-3">
            {publicPackages.map((packageItem) => (
              <article
                key={packageItem.id}
                className="relative rounded-[1.5rem] border border-[#ece6df] bg-white p-5 shadow-[0_14px_34px_rgba(73,56,37,0.05)]"
              >
                {packageItem.isRecommended ? (
                  <span className="absolute left-6 top-5 rounded-full bg-[#fff4df] px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#a76b00]">
                    Most popular
                  </span>
                ) : null}

                <h3 className={`font-display text-[1.7rem] leading-none text-[#111111] ${packageItem.isRecommended ? 'mt-8' : ''}`}>{packageItem.packageName}</h3>
                <p className="mt-3 text-[1.7rem] font-semibold leading-none text-[#111111]">{formatPackagePrice(packageItem)}</p>

                <ul className="mt-4 space-y-2.5 text-sm leading-6 text-[#5f5951]">
                  <li><span className="font-semibold text-[#111111]">Duration:</span> {packageItem.shootDuration || 'Not provided'}</li>
                  <li><span className="font-semibold text-[#111111]">Photographers:</span> {packageItem.numberOfPhotographers || 'Not provided'}</li>
                  <li><span className="font-semibold text-[#111111]">Edited photos:</span> {packageItem.editedPhotos || 'Not provided'}</li>
                  <li><span className="font-semibold text-[#111111]">Deliverables:</span> {buildPackageDeliverables(packageItem)}</li>
                </ul>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => handlePackageMessage(packageItem)}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black"
                  >
                    Message
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-5 rounded-[2rem] border border-[#ece6df] bg-white px-4 py-4 shadow-[0_18px_48px_rgba(73,56,37,0.06)] sm:px-5 sm:py-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-[2rem] leading-none text-[#111111]">Availability</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-[#6b655d]">
              Check unavailable dates before reaching out.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#b8d6b0] bg-[#edf8e8] px-3 py-1.5 text-xs font-semibold text-[#3f6a33]">
              Available
            </span>
            <span className="rounded-full border border-[#e3b7b7] bg-[#fff0f0] px-3 py-1.5 text-xs font-semibold text-[#8d3535]">
              Booked
            </span>
            <span className="rounded-full border border-[#d8c7ef] bg-[#f6f0ff] px-3 py-1.5 text-xs font-semibold text-[#6f52a5]">
              Manually blocked
            </span>
          </div>
        </div>

        <div className="mt-4 rounded-[1.5rem] border border-[#ece6df] bg-[#fffdfa] p-3.5">
          <div className="flex flex-col gap-3 border-b border-[#eee7de] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-display text-[2rem] text-[#111111]">{monthLabel}</h3>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ddd5cb] bg-white text-base text-[#111111] transition hover:bg-[#faf7f2]"
                aria-label="Show previous month"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => setVisibleMonth(startOfMonth(new Date()))}
                className="rounded-full border border-[#ddd5cb] bg-white px-4 py-2 text-sm font-semibold text-[#111111] transition hover:bg-[#faf7f2]"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ddd5cb] bg-white text-base text-[#111111] transition hover:bg-[#faf7f2]"
                aria-label="Show next month"
              >
                →
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-2">
            {weekdayLabels.map((label) => (
              <div
                key={label}
                className="rounded-full bg-[#f7f4ef] px-2 py-2 text-center text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#7d7467]"
              >
                {label}
              </div>
            ))}

            {availabilityDays.map((day) => {
              const isBlocked = blockedDates.includes(day.key)
              const isBooked = bookedDates.includes(day.key)
              const isToday = day.key === toDateKey(new Date())

              if (!day.inMonth) {
                return (
                  <div
                    key={day.key}
                    aria-hidden="true"
                    className="min-h-[4.8rem] rounded-[1.2rem] border border-transparent bg-transparent"
                  />
                )
              }

              return (
                <div
                  key={day.key}
                  className={`min-h-[4.8rem] rounded-[1.2rem] border p-2.5 ${
                    isBooked
                      ? 'border-[#e3b7b7] bg-[#f8dede] text-[#5f1f1f]'
                      : isBlocked
                      ? 'border-[#d8c7ef] bg-[#f5efff] text-[#60488f]'
                      : 'border-[#b8d6b0] bg-[#edf8e8] text-[#355b2c]'
                  } ${isToday ? 'ring-2 ring-olive/20' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-base font-semibold">{day.date.getDate()}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[0.55rem] font-semibold uppercase tracking-[0.14em] ${
                        isBooked
                          ? 'bg-[#fff5f5] text-[#8d3535]'
                          : isBlocked
                          ? 'bg-[#fbf7ff] text-[#6f52a5]'
                          : 'bg-white/80 text-[#3f6a33]'
                      }`}
                    >
                      {isBooked ? 'Booked' : isBlocked ? 'Blocked' : 'Free'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {profile.reviews?.length ? (
        <section className="mt-5 rounded-[2rem] border border-[#ece6df] bg-white px-4 py-4 shadow-[0_18px_48px_rgba(73,56,37,0.06)] sm:px-5 sm:py-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-[2rem] leading-none text-[#111111]">Reviews</h2>
              <p className="mt-1 text-sm text-[#6b655d]">
                {profile.rating.toFixed(1)} / 5 from {profile.reviews.length} client review{profile.reviews.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 xl:grid-cols-3">
            {profile.reviews.slice(0, 3).map((review) => (
              <article
                key={review.id}
                className="rounded-[1.5rem] border border-[#ece6df] bg-white p-5 shadow-[0_14px_34px_rgba(73,56,37,0.05)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {review.clientImageUrl ? (
                      <img src={review.clientImageUrl} alt={review.clientName} className="h-11 w-11 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#111111] text-sm font-semibold text-white">
                        {getInitials(review.clientName)}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">{review.clientName}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#7d7467]">{formatReviewDate(review.createdAt)}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#fff6df] px-3 py-1 text-sm font-semibold text-[#a76b00]">
                    {review.rating}.0
                  </span>
                </div>

                <p className="mt-4 text-sm leading-7 text-[#4f4a43]">{review.comment}</p>

                {review.tags?.length ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {review.tags.map((tag) => (
                      <span key={tag} className="rounded-full border border-[#ece6df] bg-[#faf7f2] px-3 py-1 text-xs font-semibold text-[#6b655d]">
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}

const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function Detail({ label, value, icon = null }) {
  return (
    <div className="flex gap-3">
      {icon ? <span className="mt-0.5 text-[#7d7467]">{icon}</span> : null}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7d7467]">{label}</p>
        <p className="mt-2 text-sm leading-7 text-[#2f2b27]">{value}</p>
      </div>
    </div>
  )
}

function formatPackagePrice(packageItem) {
  const packagePrice = packageItem.packagePrice ?? packageItem.fixedPrice ?? packageItem.minPrice ?? ''

  if (packagePrice) {
    return `S$ ${Number(packagePrice).toLocaleString()}`
  }

  return 'Custom quote'
}

function buildRequestQuoteTemplate(photographerName, packageName = '') {
  return `Hi ${photographerName}, I would like to request a quote${packageName ? ` for your ${packageName} package` : ' for my shoot'}.

Type of shoot:
Budget:`
}

function firstName(name = '') {
  return String(name).trim().split(' ')[0] || 'this photographer'
}

function buildExperienceLabel(profile) {
  const years = Number(profile?.yearsExperience || 0)

  if (Number.isFinite(years) && years > 0) {
    return `${years} year${years === 1 ? '' : 's'} of experience in shooting ${firstName(profile?.tagline || profile?.specialties?.[0] || 'photography').toLowerCase()}`
  }

  return 'Experienced photographer'
}

function buildRatingLabel(profile) {
  const reviewCount = Array.isArray(profile?.reviews) ? profile.reviews.length : 0
  return `${profile.rating.toFixed(1)} / 5${reviewCount ? ` (${reviewCount} review${reviewCount === 1 ? '' : 's'})` : ''}`
}

function getInitials(name = '') {
  return String(name)
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'PM'
}

function formatReviewDate(value) {
  if (!value) {
    return 'Recent review'
  }

  return new Date(value).toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function buildPackageDeliverables(packageItem) {
  const deliverables = []

  if (packageItem.onlineGalleryIncluded) {
    deliverables.push('Online gallery')
  }
  if (packageItem.rawPhotosIncluded) {
    deliverables.push('Raw photos')
  }
  if (packageItem.photoAlbumIncluded) {
    deliverables.push('Photo album')
  }
  if (packageItem.videoHighlightIncluded) {
    deliverables.push('Video highlight')
  }
  if (packageItem.deliveryTimeframe) {
    deliverables.push(`Delivered in ${packageItem.deliveryTimeframe}`)
  }

  return deliverables.length ? deliverables.join(', ') : 'Not provided'
}

function buildPublicPortfolioImages(creator, profile, portfolioRows = []) {
  const fetchedRowImages = portfolioRows
    .flatMap((row) => (Array.isArray(row?.photos) ? row.photos : []))
    .map((photo) => photo?.image)
    .filter(Boolean)
  const collectionImages = extractPortfolioCollectionImages(profile?.linkedUser)
  const rowImages = Array.isArray(creator?.portfolioRowImages) ? creator.portfolioRowImages : []
  const excludedImages = new Set([creator?.coverPhoto, creator?.profilePhoto, profile?.coverPhoto, profile?.profilePhoto].filter(Boolean))

  return [...new Set([...fetchedRowImages, ...collectionImages, ...rowImages])]
    .filter((image) => Boolean(image) && !excludedImages.has(image))
    .slice(0, 6)
}

function groupPortfolioImagesByEventType(images, photographerName) {
  const groupedRows = new Map()

  images.forEach((image) => {
    const groupKey = `${image.photographerId}::${String(image.eventType || '').toLowerCase()}`
    const existingRow = groupedRows.get(groupKey)

    if (!existingRow) {
      groupedRows.set(groupKey, {
        collectionId: groupKey,
        ownerUserId: image.photographerId,
        eventType: image.eventType,
        name: image.title || image.eventType,
        description: image.caption || '',
        photographerNames: [photographerName],
        photos: [buildPortfolioPhotoCard(image, photographerName)],
      })
      return
    }

    existingRow.photos.push(buildPortfolioPhotoCard(image, photographerName))

    if (!existingRow.description && image.caption) {
      existingRow.description = image.caption
    }
  })

  return Array.from(groupedRows.values())
}

function buildPortfolioPhotoCard(image, photographerName) {
  return {
    id: image.id,
    image: image.imageUrl,
    title: image.title || image.eventType || 'Portfolio image',
    photographer: photographerName,
  }
}

function extractPortfolioCollectionImages(user) {
  const collections = Array.isArray(user?.portfolioCollections)
    ? user.portfolioCollections
    : Array.isArray(user?.photographerProfile?.portfolioCollections)
      ? user.photographerProfile.portfolioCollections
      : []

  return collections.flatMap((collection) =>
    (Array.isArray(collection?.photos) ? collection.photos : [])
      .map((photo) => photo?.url || photo?.previewUrl || photo?.src)
      .filter(Boolean),
  )
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
      <path d="M12 21s6-5.4 6-11a6 6 0 1 0-12 0c0 5.6 6 11 6 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  )
}

function MoneyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M12 8v8" />
      <path d="M15 10.5c0-1.1-1.3-2-3-2s-3 .9-3 2 1.3 2 3 2 3 .9 3 2-1.3 2-3 2-3-.9-3-2" />
    </svg>
  )
}

function StarOutlineIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
      <path d="m12 3 2.8 5.6 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.5l6.2-.9L12 3Z" />
    </svg>
  )
}

function SparklesIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
      <path d="m12 3 1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3Z" />
      <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
      <path d="m5 14 .9 2.1L8 17l-2.1.9L5 20l-.9-2.1L2 17l2.1-.9L5 14Z" />
    </svg>
  )
}

function StyleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
      <circle cx="13.5" cy="6.5" r="2.5" />
      <circle cx="7.5" cy="10" r="2" />
      <circle cx="17.5" cy="12" r="2" />
      <circle cx="10" cy="17" r="2" />
      <path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.8-.5-1.3-.5-2 0-.9.8-1.7 1.9-1.7H17A4 4 0 0 0 21 11a8 8 0 0 0-9-8Z" />
    </svg>
  )
}

function HeartOutlineIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
      <path d="m12 20-1.2-1C5.6 14.2 2 11 2 7.1A4.1 4.1 0 0 1 6.1 3c2 0 3.3 1 3.9 2 .6-1 1.9-2 3.9-2A4.1 4.1 0 0 1 18 7.1c0 3.9-3.6 7.1-8.8 11.9L12 20Z" />
    </svg>
  )
}

function BackArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
      <path d="M9 12h10" />
    </svg>
  )
}

function addMonths(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function buildCalendarDays(visibleMonth) {
  const start = new Date(visibleMonth)
  start.setDate(1)
  const mondayFirstOffset = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - mondayFirstOffset)

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)

    return {
      key: toDateKey(date),
      date,
      inMonth: date.getMonth() === visibleMonth.getMonth(),
    }
  })
}

export default PhotographerProfilePage
