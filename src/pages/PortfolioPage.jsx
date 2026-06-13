import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import EventShowcaseRow from '../components/EventShowcaseRow'
import SectionHeading from '../components/SectionHeading'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'
import {
  deletePortfolioImagesByEventType,
  fetchEventGalleryImages,
  fetchPortfolioImagesByPhotographer,
  uploadPortfolioImage,
} from '../lib/portfolioImages'

function PortfolioPage() {
  const location = useLocation()
  const { currentUser } = useAuth()
  const isPublicEventPage = location.pathname === '/event' || location.pathname === '/portfolio'
  const canManagePortfolio = currentUser?.role === 'photographer'
  const fileInputRef = useRef(null)

  usePageTitle(currentUser?.role === 'photographer' ? 'Portfolio | PhotoMatch' : 'Event | PhotoMatch')

  const [collectionTitle, setCollectionTitle] = useState('')
  const [collectionDescription, setCollectionDescription] = useState('')
  const [pendingImages, setPendingImages] = useState([])
  const [uploadMessage, setUploadMessage] = useState('')
  const [uploaderResetKey, setUploaderResetKey] = useState(0)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [portfolioRows, setPortfolioRows] = useState([])
  const [isLoadingRows, setIsLoadingRows] = useState(true)
  const [activePublicPhoto, setActivePublicPhoto] = useState(null)

  const publicCategoryOptions = useMemo(() => {
    if (canManagePortfolio) {
      return ['All']
    }

    const categories = []

    portfolioRows.forEach((row) => {
      const name = String(row.name || '').trim()

      if (!name) {
        return
      }

      if (!categories.some((item) => item.toLowerCase() === name.toLowerCase())) {
        categories.push(name)
      }
    })

    return ['All', ...categories]
  }, [canManagePortfolio, portfolioRows])

  const visibleRows = useMemo(() => {
    if (canManagePortfolio || selectedCategory === 'All') {
      return portfolioRows
    }

    return portfolioRows.filter((row) => String(row.name || '').toLowerCase() === selectedCategory.toLowerCase())
  }, [canManagePortfolio, portfolioRows, selectedCategory])

  const publicGalleryPhotos = useMemo(() => {
    if (canManagePortfolio || !isPublicEventPage) {
      return []
    }

    const flattenedPhotos = visibleRows.flatMap((row) =>
      row.photos.map((photo, index) => ({
        ...photo,
        galleryKey: `${row.collectionId}-${photo.id || photo.image || index}`,
        rowName: row.name,
      })),
    )

    const randomizedPhotos = [...flattenedPhotos]

    for (let index = randomizedPhotos.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1))
      ;[randomizedPhotos[index], randomizedPhotos[swapIndex]] = [randomizedPhotos[swapIndex], randomizedPhotos[index]]
    }

    return randomizedPhotos
  }, [canManagePortfolio, isPublicEventPage, visibleRows])

  useEffect(() => {
    setSelectedCategory('All')
  }, [canManagePortfolio])

  useEffect(() => {
    let isCancelled = false

    async function loadRows() {
      setIsLoadingRows(true)

      try {
        // Photographer Portfolio and public Event page now read from the same
        // portfolio_images table so both surfaces stay in sync after refresh.
        const nextRows = canManagePortfolio && currentUser?.id
          ? groupPortfolioImagesByEventType(
              await fetchPortfolioImagesByPhotographer(currentUser.id),
              getPhotographerDisplayName(currentUser),
            )
          : await fetchEventGalleryImages()

        if (!isCancelled) {
          setPortfolioRows(nextRows)
        }
      } catch {
        if (!isCancelled) {
          setPortfolioRows([])
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingRows(false)
        }
      }
    }

    void loadRows()

    return () => {
      isCancelled = true
    }
  }, [canManagePortfolio, currentUser?.id, currentUser?.name, currentUser?.photographerProfile?.name])

  useEffect(() => {
    return () => {
      pendingImages.forEach((item) => {
        if (item?.previewUrl) {
          URL.revokeObjectURL(item.previewUrl)
        }
      })
    }
  }, [pendingImages])

  function resetPendingUploads() {
    pendingImages.forEach((item) => {
      if (item?.previewUrl) {
        URL.revokeObjectURL(item.previewUrl)
      }
    })

    setPendingImages([])

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  async function reloadPortfolioRows() {
    const nextRows = canManagePortfolio && currentUser?.id
      ? groupPortfolioImagesByEventType(
          await fetchPortfolioImagesByPhotographer(currentUser.id),
          getPhotographerDisplayName(currentUser),
        )
      : await fetchEventGalleryImages()

    setPortfolioRows(nextRows)
  }

  function handleSelectFiles(event) {
    const files = Array.from(event.target.files || [])

    if (!files.length) {
      return
    }

    setUploadMessage('')

    Promise.all(files.map((file) => compressImageFile(file)))
      .then((preparedFiles) => {
        const nextPendingImages = preparedFiles.filter(Boolean)

        setPendingImages((current) => [...current, ...nextPendingImages])
        setUploadMessage(
          nextPendingImages.length
            ? `${nextPendingImages.length} ${nextPendingImages.length === 1 ? 'photo is' : 'photos are'} ready for this category.`
            : '',
        )
      })
      .catch(() => {
        setUploadMessage('We could not process those photos. Please try again.')
      })
      .finally(() => {
        event.target.value = ''
      })
  }

  function removePendingImage(previewUrl) {
    setPendingImages((current) => {
      const targetImage = current.find((item) => item.previewUrl === previewUrl)

      if (targetImage?.previewUrl) {
        URL.revokeObjectURL(targetImage.previewUrl)
      }

      return current.filter((item) => item.previewUrl !== previewUrl)
    })
  }

  async function handleSavePortfolioGroup() {
    const normalizedTitle = collectionTitle.trim()
    const normalizedDescription = collectionDescription.trim()

    if (!normalizedTitle || !pendingImages.length || !currentUser?.id) {
      setUploadMessage('Add a category title and at least one photo before saving.')
      return
    }

    const existingRow = portfolioRows.find(
      (row) => String(row.eventType || row.name || '').toLowerCase() === normalizedTitle.toLowerCase(),
    )
    const startingDisplayOrder = existingRow?.photos?.length || 0

    try {
      setUploadMessage('Saving portfolio images...')

      await Promise.all(
        pendingImages.map((image, index) =>
          uploadPortfolioImage({
            photographerId: currentUser.id,
            file: image.file,
            eventType: normalizedTitle,
            title: normalizedTitle,
            caption: normalizedDescription,
            displayOrder: startingDisplayOrder + index,
          }),
        ),
      )

      await reloadPortfolioRows()
      setCollectionTitle('')
      setCollectionDescription('')
      resetPendingUploads()
      setUploaderResetKey((current) => current + 1)
      setUploadMessage('Portfolio row added successfully.')
    } catch {
      setUploadMessage('We could not save this portfolio row. Try fewer or smaller photos.')
    }
  }

  async function handleDeleteCollection(collectionId) {
    const rowToDelete = portfolioRows.find((row) => row.collectionId === collectionId)

    if (!rowToDelete || !currentUser?.id) {
      return
    }

    try {
      await deletePortfolioImagesByEventType(currentUser.id, rowToDelete.eventType)
      await reloadPortfolioRows()
      setUploadMessage('Portfolio row removed successfully.')
    } catch {
      setUploadMessage('We could not remove this portfolio row right now. Please try again.')
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 lg:px-8">
      {!canManagePortfolio && isPublicEventPage ? (
        <section className="border-b border-[color:rgba(17,17,17,0.08)] px-0 pt-0">
          <div className="max-w-4xl">
            <SectionHeading
              eyebrow="Event Gallery"
              title="Explore Event Photos"
              description="Browse a shared pool of photos from different events and photographers."
            />
          </div>

          {publicCategoryOptions.length > 1 ? (
            <div className="mt-8 flex flex-wrap gap-3 pb-3">
              {publicCategoryOptions.map((category) => {
                const isActive = category === selectedCategory

                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-[#2B2723] text-white shadow-[0_12px_24px_rgba(43,39,35,0.18)]'
                        : 'border border-[color:var(--color-stroke)] bg-white/88 text-ink hover:bg-sand'
                    }`}
                  >
                    {category}
                  </button>
                )
              })}
            </div>
          ) : null}

        </section>
      ) : null}

      {canManagePortfolio ? (
        <section className="rounded-[2.5rem] border border-[color:var(--color-stroke)] bg-white/72 p-6 shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-8">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-soft-ink">Photographer Uploads</p>
            <h2 className="mt-4 font-display text-4xl leading-tight text-ink sm:text-5xl">Build your own portfolio rows.</h2>
            <p className="mt-4 text-sm leading-8 text-soft-ink sm:text-base">
              Upload photos to one event category and the same images will power both your portfolio page and the public Event page.
            </p>
          </div>

          <div key={uploaderResetKey}>
            <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1fr_auto]">
              <label className="block">
                <span className="mb-3 block text-sm font-semibold text-soft-ink">Category title</span>
                <input
                  type="text"
                  value={collectionTitle}
                  onChange={(event) => setCollectionTitle(event.target.value)}
                  placeholder="Example: Birthday"
                  className={inputClassName}
                />
              </label>
              <label className="block">
                <span className="mb-3 block text-sm font-semibold text-soft-ink">Short description</span>
                <input
                  type="text"
                  value={collectionDescription}
                  onChange={(event) => setCollectionDescription(event.target.value)}
                  placeholder="Optional line describing this row"
                  className={inputClassName}
                />
              </label>
              <div className="flex items-end">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleSelectFiles}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
                >
                  Upload Photos
                </button>
              </div>
            </div>

            {pendingImages.length ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                {pendingImages.map((image) => (
                  <div key={image.previewUrl} className="relative overflow-hidden rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-white">
                    <img src={image.previewUrl} alt="Pending portfolio upload" className="h-48 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePendingImage(image.previewUrl)}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#2B2723] text-lg text-white shadow-[0_10px_24px_rgba(43,39,35,0.22)]"
                      aria-label="Remove photo"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {uploadMessage ? <p className="mt-5 text-sm font-medium text-soft-ink">{uploadMessage}</p> : null}

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleSavePortfolioGroup}
              className="inline-flex rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
            >
              Save Portfolio Row
            </button>
          </div>
        </section>
      ) : null}

      <div className={`${canManagePortfolio ? 'mt-12' : 'mt-4'} space-y-12`}>
        {isLoadingRows ? (
          <section className="rounded-[2.5rem] border border-[color:var(--color-stroke)] bg-white/60 px-6 py-12 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
            <h2 className="font-display text-4xl text-ink">Loading galleries...</h2>
            <p className="mt-4 text-base leading-8 text-soft-ink">
              We are loading the latest portfolio images from the database.
            </p>
          </section>
        ) : !canManagePortfolio && isPublicEventPage ? (
          publicGalleryPhotos.length ? (
            <section className="columns-1 gap-0 sm:columns-2 xl:columns-3">
              {publicGalleryPhotos.map((photo, index) => (
                <button
                  key={photo.galleryKey}
                  type="button"
                  onClick={() => setActivePublicPhoto(index)}
                  className="mb-0 block w-full break-inside-avoid text-left align-top"
                  aria-label={`Open ${photo.title || photo.rowName || 'gallery'} image ${index + 1}`}
                >
                  <img
                    src={photo.image}
                    alt={photo.title || photo.rowName || 'Event gallery photo'}
                    className="block h-auto w-full object-contain"
                  />
                </button>
              ))}
            </section>
          ) : (
            <section className="rounded-[2.5rem] border border-[color:var(--color-stroke)] bg-white/60 px-6 py-12 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
              <h2 className="font-display text-4xl text-ink">No uploaded event rows yet.</h2>
              <p className="mt-4 text-base leading-8 text-soft-ink">
                {selectedCategory === 'All'
                  ? 'Photographer-posted portfolio categories will appear here once they upload and group their photos.'
                  : `No public rows found for ${selectedCategory} yet.`}
              </p>
            </section>
          )
        ) : visibleRows.length ? (
          visibleRows.map((row) => (
            <EventShowcaseRow
              key={row.collectionId}
              row={row}
              onDeleteRow={row.isEditable ? handleDeleteCollection : undefined}
            />
          ))
        ) : (
          <section className="rounded-[2.5rem] border border-[color:var(--color-stroke)] bg-white/60 px-6 py-12 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
            <h2 className="font-display text-4xl text-ink">No uploaded event rows yet.</h2>
            <p className="mt-4 text-base leading-8 text-soft-ink">
              {canManagePortfolio
                ? 'Your portfolio starts empty. Add your first row when you are ready.'
                : selectedCategory === 'All'
                  ? 'Photographer-posted portfolio categories will appear here once they upload and group their photos.'
                  : `No public rows found for ${selectedCategory} yet.`}
            </p>
          </section>
        )}
      </div>

      {!canManagePortfolio && isPublicEventPage && activePublicPhoto !== null && publicGalleryPhotos[activePublicPhoto] ? (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-[rgba(20,16,14,0.88)] backdrop-blur-sm"
          onClick={() => setActivePublicPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setActivePublicPhoto(null)}
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-2xl text-white transition hover:bg-white/18"
            aria-label="Close full image"
          >
            ×
          </button>
          {publicGalleryPhotos.length > 1 ? (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  setActivePublicPhoto((current) =>
                    current === null ? current : current === 0 ? publicGalleryPhotos.length - 1 : current - 1,
                  )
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
                  setActivePublicPhoto((current) =>
                    current === null ? current : current === publicGalleryPhotos.length - 1 ? 0 : current + 1,
                  )
                }}
                className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-white/10 text-2xl text-white transition hover:bg-white/18 sm:right-8"
                aria-label="Show next photo"
              >
                →
              </button>
            </>
          ) : null}
          <img
            src={publicGalleryPhotos[activePublicPhoto].image}
            alt={publicGalleryPhotos[activePublicPhoto].title || publicGalleryPhotos[activePublicPhoto].rowName || 'Event gallery photo'}
            className="max-h-screen max-w-screen object-contain"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      ) : null}
    </div>
  )
}

export default PortfolioPage

const inputClassName =
  'w-full rounded-full border border-[color:var(--color-border-strong)] bg-white px-5 py-3 text-sm text-ink outline-none transition focus:border-black'

function getPhotographerDisplayName(currentUser) {
  return currentUser?.photographerProfile?.name || currentUser?.name || 'Photographer'
}

// Photographer Portfolio loads the same portfolio_images rows and groups them
// by event_type so each uploaded category becomes one row in the UI.
function groupPortfolioImagesByEventType(images, photographerName) {
  const groupedRows = new Map()

  images.forEach((image) => {
    const groupKey = `${image.photographerId}::${String(image.eventType || '').toLowerCase()}`
    const existingRow = groupedRows.get(groupKey)

    if (!existingRow) {
      groupedRows.set(groupKey, {
        collectionId: groupKey,
        ownerUserId: image.photographerId,
        isEditable: true,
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
    imagePath: image.imagePath,
    title: image.title || image.eventType || 'Portfolio image',
    photographer: photographerName,
  }
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      const image = new Image()

      image.onload = async () => {
        try {
          const compressedFile = await encodeCompressedImage(image, file.name)
          const previewUrl = URL.createObjectURL(compressedFile)

          resolve({
            file: compressedFile,
            previewUrl,
          })
        } catch {
          reject(new Error('Could not prepare image canvas.'))
        }
      }

      image.onerror = () => reject(new Error('Could not read image file.'))
      image.src = typeof reader.result === 'string' ? reader.result : ''
    }

    reader.onerror = () => reject(new Error('Could not load file.'))
    reader.readAsDataURL(file)
  })
}

function encodeCompressedImage(image, originalFileName) {
  const canvas = document.createElement('canvas')
  const longestSide = 1400
  const scale = Math.min(1, longestSide / Math.max(image.width, image.height))

  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))

  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Could not prepare image canvas.')
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height)

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not compress image.'))
          return
        }

        const normalizedBaseName = String(originalFileName || 'portfolio-image')
          .replace(/\.[^/.]+$/, '')
          .replace(/\s+/g, '-')

        resolve(new File([blob], `${normalizedBaseName}.webp`, { type: 'image/webp' }))
      },
      'image/webp',
      0.78,
    )
  })
}
