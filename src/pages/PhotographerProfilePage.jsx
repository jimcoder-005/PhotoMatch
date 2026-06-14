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
    <div className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div className="overflow-hidden rounded-[2.4rem] border border-[color:var(--color-stroke)] bg-white/78 shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
          <img src={profile.coverPhoto} alt={profile.name} className="h-[32rem] w-full object-cover" />
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-soft-ink">{creator.serviceType}</p>
          <h1 className="mt-4 font-display text-6xl leading-none text-ink">{profile.name}</h1>
          <p className="mt-4 text-lg font-semibold text-soft-ink">{profile.tagline}</p>
          <p className="mt-2 text-lg text-soft-ink">{profile.location}</p>
          <p className="mt-6 text-base leading-8 text-soft-ink">{profile.bio}</p>

          <div className="mt-8 grid gap-4 rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/78 p-6 shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:grid-cols-2">
            <Detail label="Starting price" value={`S$ ${profile.startingPrice.toLocaleString()}`} />
            <Detail label="Rating" value={`${profile.rating.toFixed(1)} / 5`} />
            <Detail label="Specialties" value={profile.specialties.join(', ')} />
            <Detail label="Styles" value={profile.styles.join(', ')} />
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <button
              onClick={handleMessage}
              type="button"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-olive px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#46523f]"
            >
              Message
            </button>
            <button
              onClick={handleSave}
              type="button"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-center text-sm font-semibold text-ink transition hover:bg-sand"
            >
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <Link
              to="/photographers"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-center text-sm font-semibold text-ink transition hover:bg-sand"
            >
              Back to Browse
            </Link>
          </div>
        </div>
      </div>

      {portfolioImages.length ? (
        <section className="mt-12">
          <p className="mb-6 text-sm font-semibold uppercase tracking-[0.24em] text-soft-ink">Portfolio</p>
          <div className="columns-1 gap-4 sm:columns-2 xl:columns-3">
            {portfolioImages.map((image, index) => (
              <figure
                key={`${image}-${index}`}
                className="mb-4 break-inside-avoid overflow-hidden rounded-[1.8rem] shadow-[0_16px_40px_rgba(0,0,0,0.08)]"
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

      <section className="mt-12 rounded-[2.4rem] border border-[color:var(--color-stroke)] bg-white/78 p-8 shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-soft-ink">Availability</p>
            <h2 className="mt-4 font-display text-5xl leading-none text-ink">Calendar</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-soft-ink">
              Check unavailable dates before reaching out.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-[#b8d6b0] bg-[#edf8e8] px-4 py-2 text-sm font-semibold text-[#3f6a33]">
              Available
            </span>
            <span className="rounded-full border border-[#e3b7b7] bg-[#fff0f0] px-4 py-2 text-sm font-semibold text-[#8d3535]">
              Booked
            </span>
            <span className="rounded-full border border-[#d8c7ef] bg-[#f6f0ff] px-4 py-2 text-sm font-semibold text-[#6f52a5]">
              Manually blocked
            </span>
          </div>
        </div>

        <div className="mt-8 rounded-[2rem] border border-[color:var(--color-stroke)] bg-[var(--color-surface)] p-6">
          <div className="flex flex-col gap-4 border-b border-[color:var(--color-stroke)] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-display text-3xl text-ink">{monthLabel}</h3>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-lg text-ink transition hover:bg-sand"
                aria-label="Show previous month"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => setVisibleMonth(startOfMonth(new Date()))}
                className="rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-sand"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-lg text-ink transition hover:bg-sand"
                aria-label="Show next month"
              >
                →
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-7 gap-3">
            {weekdayLabels.map((label) => (
              <div
                key={label}
                className="rounded-full bg-[#f3f4f6] px-3 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-soft-ink"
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
                    className="min-h-[6.5rem] rounded-[1.5rem] border border-transparent bg-transparent"
                  />
                )
              }

              return (
                <div
                  key={day.key}
                  className={`min-h-[6.5rem] rounded-[1.5rem] border p-3 ${
                    isBooked
                      ? 'border-[#e3b7b7] bg-[#f8dede] text-[#5f1f1f]'
                      : isBlocked
                      ? 'border-[#d8c7ef] bg-[#f5efff] text-[#60488f]'
                      : 'border-[#b8d6b0] bg-[#edf8e8] text-[#355b2c]'
                  } ${isToday ? 'ring-2 ring-olive/20' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-lg font-semibold">{day.date.getDate()}</span>
                    <span
                      className={`rounded-full px-2 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.14em] ${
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

      {publicPackages.length ? (
        <section className="mt-12 rounded-[2.4rem] border border-[color:var(--color-stroke)] bg-white/78 p-8 shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-soft-ink">Packages & Pricing</p>
              <h2 className="mt-4 font-display text-5xl leading-none text-ink">Packages clients can review before enquiring.</h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-soft-ink">
              These packages help clients understand typical pricing, coverage, and deliverables before they request a custom quote.
            </p>
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-3">
            {publicPackages.map((packageItem) => (
              <article
                key={packageItem.id}
                className="relative rounded-[2rem] border border-[color:var(--color-stroke)] bg-white p-6 shadow-[0_16px_40px_rgba(0,0,0,0.06)]"
              >
                {packageItem.isRecommended ? (
                  <span className="absolute right-5 top-5 rounded-full bg-[#eef0ff] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#4f46e5]">
                    Recommended
                  </span>
                ) : null}

                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-soft-ink">{packageItem.category || 'Photography package'}</p>
                <h3 className="mt-4 font-display text-4xl leading-none text-ink">{packageItem.packageName}</h3>
                <p className="mt-4 text-sm leading-7 text-soft-ink">{packageItem.description || 'Package details prepared for clients who want a clearer pricing starting point.'}</p>

                <div className="mt-6 rounded-[1.6rem] bg-[#f7f8ff] px-5 py-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#6366f1]">Price</p>
                  <p className="mt-2 font-display text-3xl text-ink">{formatPackagePrice(packageItem)}</p>
                </div>

                <ul className="mt-6 space-y-3 text-sm leading-7 text-soft-ink">
                  <li><span className="font-semibold text-ink">Duration:</span> {packageItem.shootDuration || 'Not provided'}</li>
                  <li><span className="font-semibold text-ink">Photographers:</span> {packageItem.numberOfPhotographers || 'Not provided'}</li>
                  <li><span className="font-semibold text-ink">Edited photos:</span> {packageItem.editedPhotos || 'Not provided'}</li>
                  <li><span className="font-semibold text-ink">Deliverables:</span> {buildPackageDeliverables(packageItem)}</li>
                </ul>

                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handlePackageMessage(packageItem)}
                    className="inline-flex min-h-12 items-center justify-center rounded-full bg-olive px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
                  >
                    Message
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}

const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-soft-ink">{label}</p>
      <p className="mt-2 text-sm leading-7 text-soft-ink">{value}</p>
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
