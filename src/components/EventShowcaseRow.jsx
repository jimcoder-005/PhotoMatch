import { useEffect, useRef, useState } from 'react'

function EventShowcaseRow({
  row,
  variant = 'portfolio',
  onDeleteRow,
  onDragStartRow,
  onDragOverRow,
  onDropRow,
  onDragEndRow,
}) {
  const trackRef = useRef(null)
  const isEventGallery = variant === 'event-gallery'
  const displayedPhotos = isEventGallery ? row.photos.slice(0, 6) : row.photos
  const showSliderButtons = !isEventGallery && row.photos.length > 3
  const [activePhotoIndex, setActivePhotoIndex] = useState(null)
  const canDeleteRow = typeof onDeleteRow === 'function'
  const canDragRows = typeof onDragStartRow === 'function'
  const showManagementControls = canDeleteRow || canDragRows

  function scrollRow(direction) {
    if (!trackRef.current) {
      return
    }

    const scrollAmount = trackRef.current.clientWidth * 0.82

    trackRef.current.scrollBy({
      left: direction === 'right' ? scrollAmount : -scrollAmount,
      behavior: 'smooth',
    })
  }

  function openLightbox(index) {
    setActivePhotoIndex(index)
  }

  function closeLightbox() {
    setActivePhotoIndex(null)
  }

  function showPreviousPhoto() {
    setActivePhotoIndex((current) => {
      if (current === null) {
        return current
      }

      return current === 0 ? row.photos.length - 1 : current - 1
    })
  }

  function showNextPhoto() {
    setActivePhotoIndex((current) => {
      if (current === null) {
        return current
      }

      return current === row.photos.length - 1 ? 0 : current + 1
    })
  }

  useEffect(() => {
    if (activePhotoIndex === null) {
      return undefined
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        closeLightbox()
      }

      if (event.key === 'ArrowLeft') {
        showPreviousPhoto()
      }

      if (event.key === 'ArrowRight') {
        showNextPhoto()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activePhotoIndex, row.photos.length])

  const activePhoto = activePhotoIndex !== null ? row.photos[activePhotoIndex] : null
  const contributorLabel = row.photographerNames?.length
    ? row.photographerNames.join(', ')
    : row.photos[0]?.photographer || ''

  if (isEventGallery) {
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          {displayedPhotos.map((photo, index) => (
            <button
              key={photo.id || photo.title || photo.image}
              type="button"
              onClick={() => openLightbox(index)}
              className="block w-full overflow-hidden rounded-[1.35rem] bg-white shadow-[0_14px_34px_rgba(73,56,37,0.09)]"
              aria-label={`Open ${row.name} image ${index + 1}`}
            >
              <img
                src={photo.image}
                alt={photo.title || row.name}
                className="aspect-[5/6] w-full object-cover transition duration-300 hover:scale-[1.02]"
              />
            </button>
          ))}
        </div>

        {activePhoto ? (
          <div
            className="fixed inset-0 z-[140] flex items-center justify-center bg-[rgba(20,16,14,0.88)] backdrop-blur-sm"
            onClick={closeLightbox}
          >
            <button
              type="button"
              onClick={closeLightbox}
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-2xl text-white transition hover:bg-white/18"
              aria-label="Close full image"
            >
              ×
            </button>

            {displayedPhotos.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    showPreviousPhoto()
                  }}
                  className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-white/10 text-2xl text-white transition hover:bg-white/18 sm:left-8"
                  aria-label="Show previous photo"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    showNextPhoto()
                  }}
                  className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-white/10 text-2xl text-white transition hover:bg-white/18 sm:right-8"
                  aria-label="Show next photo"
                >
                  →
                </button>
              </>
            ) : null}

            <img
              src={activePhoto.image}
              alt={activePhoto.title || row.name}
              className="max-h-screen max-w-screen object-contain"
              onClick={(event) => event.stopPropagation()}
            />
          </div>
        ) : null}
      </>
    )
  }

  return (
    <>
      <section
        draggable={showManagementControls}
        onDragStart={showManagementControls ? () => onDragStartRow?.(row.collectionId) : undefined}
        onDragOver={showManagementControls ? (event) => onDragOverRow?.(event) : undefined}
        onDrop={showManagementControls ? () => onDropRow?.(row.collectionId) : undefined}
        onDragEnd={showManagementControls ? () => onDragEndRow?.() : undefined}
        className="rounded-[2.5rem] border border-[color:var(--color-stroke)] bg-white/55 px-5 py-6 shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:px-7 lg:px-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#eef0ff] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#4f46e5]">
                Event Gallery
              </span>
              <span className="rounded-full border border-[color:var(--color-stroke)] bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-soft-ink">
                {displayedPhotos.length} photos
              </span>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-4xl leading-tight text-ink sm:text-5xl">{row.name}</h2>
              {contributorLabel ? (
                <p className="text-sm font-medium text-soft-ink">
                  <span className="font-semibold text-ink">{contributorLabel}</span>
                </p>
              ) : null}
            </div>
            {row.description ? (
              <p className="mt-4 text-sm leading-8 text-soft-ink sm:text-base">{row.description}</p>
            ) : null}
          </div>

          <div className="flex flex-col items-end gap-3">
            {showManagementControls ? (
              <div className="flex items-center gap-3">
                {canDragRows ? (
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-sand"
                    aria-label={`Drag row ${row.name}`}
                    title="Drag and drop to reorder"
                  >
                    <span className="text-base">↕</span>
                    <span>Drag Row</span>
                  </button>
                ) : null}
                {canDeleteRow ? (
                  <button
                    type="button"
                    onClick={() => onDeleteRow?.(row.collectionId)}
                    className="inline-flex items-center rounded-full border border-[#e2c8bf] bg-[#fff4f1] px-4 py-2 text-sm font-semibold text-[#8a4d36] transition hover:bg-[#fdeae3]"
                  >
                    Delete Row
                  </button>
                ) : null}
              </div>
            ) : null}

            {showSliderButtons ? (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollRow('left')}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-xl text-ink transition hover:bg-sand"
                  aria-label={`Scroll ${row.name} left`}
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => scrollRow('right')}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-xl text-ink transition hover:bg-sand"
                  aria-label={`Scroll ${row.name} right`}
                >
                  →
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <div
          ref={trackRef}
          className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {displayedPhotos.map((photo, index) => (
            <div
              key={photo.id || photo.title || photo.image}
              className="w-[22rem] shrink-0 snap-start sm:w-[28rem] lg:w-[calc((100%-2.5rem)/3)]"
            >
              <button
                type="button"
                onClick={() => openLightbox(index)}
                className="block w-full overflow-hidden rounded-[2.2rem] border border-[color:var(--color-stroke)] bg-white shadow-[0_22px_70px_rgba(73,56,37,0.12)]"
                aria-label={`Open ${row.name} image ${index + 1}`}
              >
                <img
                  src={photo.image}
                  alt={photo.title || row.name}
                  className="aspect-[5/6] w-full object-cover transition duration-300 hover:scale-[1.02]"
                />
              </button>
            </div>
          ))}
        </div>
      </section>

      {activePhoto ? (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-[rgba(20,16,14,0.88)] backdrop-blur-sm"
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-2xl text-white transition hover:bg-white/18"
            aria-label="Close full image"
          >
            ×
          </button>

          {row.photos.length > 1 ? (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  showPreviousPhoto()
                }}
                className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-white/10 text-2xl text-white transition hover:bg-white/18 sm:left-8"
                aria-label="Show previous photo"
              >
                ←
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  showNextPhoto()
                }}
                className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-white/10 text-2xl text-white transition hover:bg-white/18 sm:right-8"
                aria-label="Show next photo"
              >
                →
              </button>
            </>
          ) : null}

          <img
            src={activePhoto.image}
            alt={activePhoto.title || row.name}
            className="max-h-screen max-w-screen object-contain"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      ) : null}
    </>
  )
}

export default EventShowcaseRow
