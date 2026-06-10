import { useState } from 'react'

function FlipPhotoCard({ photo }) {
  const [isFlipped, setIsFlipped] = useState(false)
  const roundedRating = Math.round(photo.rating * 2) / 2
  const fullStars = Math.floor(roundedRating)
  const hasHalfStar = roundedRating % 1 !== 0
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)

  function openDetails() {
    setIsFlipped(true)
  }

  function closeDetails(event) {
    event.stopPropagation()
    setIsFlipped(false)
  }

  function handleFrontKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openDetails()
    }
  }

  return (
    <div className="relative aspect-[4/5] w-[18.75rem] shrink-0 rounded-[2.2rem] text-left [perspective:1200px] sm:w-[21rem] lg:w-full">
      <div
        className="relative h-full w-full rounded-[2.2rem] transition duration-700 [transform-style:preserve-3d]"
        style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
      >
        <button
          type="button"
          onClick={openDetails}
          onKeyDown={handleFrontKeyDown}
          className="absolute inset-0 overflow-hidden rounded-[2.2rem] border border-[color:var(--color-stroke)] bg-white text-left shadow-[0_22px_70px_rgba(73,56,37,0.12)] [backface-visibility:hidden] focus:outline-none"
          aria-label={'Show details for ' + photo.photographer}
        >
          <img src={photo.image} alt={photo.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5 text-white sm:p-6">
            <p className="text-[0.68rem] uppercase tracking-[0.32em] text-white/70">Tap to flip</p>
            <h3 className="mt-2 font-display text-[2rem] leading-none sm:text-[2.4rem]">{photo.title}</h3>
            <p className="mt-2 text-sm text-white/85 sm:text-base">{photo.photographer}</p>
          </div>
        </button>

        <div
          className="absolute inset-0 rounded-[2.2rem] border border-[color:var(--color-stroke)] bg-[linear-gradient(180deg,#fffdf9_0%,#f5ecdf_100%)] text-ink shadow-[0_22px_70px_rgba(43,36,31,0.16)] [backface-visibility:hidden]"
          style={{ transform: 'rotateY(180deg)' }}
        >
          <div className="flex h-full flex-col overflow-y-auto rounded-[2.2rem] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <img
                src={photo.profileImage}
                alt={photo.photographer}
                className="h-18 w-18 rounded-full border-4 border-white object-cover shadow-[0_10px_30px_rgba(73,56,37,0.12)] sm:h-20 sm:w-20"
              />
              <div className="flex items-center gap-2">
                <a
                  href={photo.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-[#d65c77] transition hover:-translate-y-0.5"
                  aria-label={photo.photographer + ' Instagram'}
                >
                  <InstagramIcon />
                </a>
                <a
                  href={photo.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white px-3 text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-ink transition hover:-translate-y-0.5"
                >
                  Portfolio
                </a>
                <button
                  type="button"
                  onClick={closeDetails}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-lg text-ink transition hover:-translate-y-0.5"
                  aria-label={'Close details for ' + photo.photographer}
                >
                  ×
                </button>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-sm font-medium text-soft-ink">{photo.role}</p>
              <h3 className="mt-2 font-display text-[2.45rem] leading-none sm:text-[3rem]">{photo.photographer}</h3>
              <p className="mt-2 text-sm text-soft-ink sm:text-base">{photo.location}</p>
            </div>

            <div className="mt-4 flex items-center gap-1 text-[#f47d7d] sm:mt-5">
              {Array.from({ length: fullStars }).map((_, index) => (
                <StarIcon key={'full-' + index} />
              ))}
              {hasHalfStar ? <HalfStarIcon /> : null}
              {Array.from({ length: emptyStars }).map((_, index) => (
                <StarIcon key={'empty-' + index} className="opacity-20" />
              ))}
              <span className="ml-2 text-sm font-semibold text-ink">{photo.rating.toFixed(1)}/5</span>
            </div>

            <p className="mt-3 text-sm italic text-soft-ink sm:text-base">{photo.experienceYears} year(s) experience</p>

            <div className="mt-4 grid gap-3 pb-2 sm:mt-5">
              <div className="rounded-[1.5rem] border border-[color:var(--color-stroke)] bg-white/80 p-4">
                <p className="text-[0.68rem] uppercase tracking-[0.34em] text-gold">Specialty</p>
                <p className="mt-3 text-sm leading-6 text-soft-ink sm:text-base">{photo.specialty}</p>
              </div>

              <div className="rounded-[1.5rem] border border-[color:var(--color-stroke)] bg-white/80 p-4">
                <p className="text-[0.68rem] uppercase tracking-[0.34em] text-gold">What they do</p>
                <p className="mt-3 text-sm leading-6 text-soft-ink sm:text-base">{photo.whatTheyDo}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StarIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={'h-5 w-5 fill-current ' + className} aria-hidden="true">
      <path d="M12 2.9l2.82 5.72 6.31.92-4.56 4.44 1.08 6.28L12 17.3l-5.65 2.96 1.08-6.28L2.87 9.54l6.31-.92L12 2.9z" />
    </svg>
  )
}

function HalfStarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <defs>
        <linearGradient id="half-star-fill">
          <stop offset="50%" stopColor="currentColor" />
          <stop offset="50%" stopColor="currentColor" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path
        fill="url(#half-star-fill)"
        d="M12 2.9l2.82 5.72 6.31.92-4.56 4.44 1.08 6.28L12 17.3l-5.65 2.96 1.08-6.28L2.87 9.54l6.31-.92L12 2.9z"
      />
    </svg>
  )
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm8.95 1.35a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 6.85A5.15 5.15 0 1 1 6.85 12 5.15 5.15 0 0 1 12 6.85Zm0 1.8A3.35 3.35 0 1 0 15.35 12 3.35 3.35 0 0 0 12 8.65Z" />
    </svg>
  )
}

export default FlipPhotoCard
