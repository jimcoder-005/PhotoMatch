import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import EventShowcaseRow from '../components/EventShowcaseRow'
import SectionHeading from '../components/SectionHeading'
import { useAuth } from '../context/AuthContext'
import { getMarketplacePhotographers } from '../lib/photographerDirectory'
import usePageTitle from '../hooks/usePageTitle'
import {
  deletePortfolioImages,
  loadPortfolioImages,
  repairPortfolioImages,
  savePortfolioImage,
} from '../lib/portfolioImageStore'

function PortfolioPage() {
  const location = useLocation()
  const isPublicEventPage = location.pathname === '/event' || location.pathname === '/portfolio'
  const fileInputRef = useRef(null)
  const { currentUser, users, publicPhotographerProfiles, updatePortfolioCollections } = useAuth()
  usePageTitle(currentUser?.role === 'photographer' ? 'Portfolio | PhotoMatch' : 'Event | PhotoMatch')
  const [collectionTitle, setCollectionTitle] = useState('')
  const [collectionDescription, setCollectionDescription] = useState('')
  const [pendingImages, setPendingImages] = useState([])
  const [uploadMessage, setUploadMessage] = useState('')
  const [draggedCollectionId, setDraggedCollectionId] = useState('')
  const [uploaderResetKey, setUploaderResetKey] = useState(0)
  const [storedPortfolioImages, setStoredPortfolioImages] = useState({})
  const [selectedCategory, setSelectedCategory] = useState('All')
  const creators = useMemo(
    () => getMarketplacePhotographers(users, publicPhotographerProfiles),
    [publicPhotographerProfiles, users],
  )

  const canManagePortfolio = currentUser?.role === 'photographer'
  const currentPhotographerCollections = currentUser?.portfolioCollections || []

  useEffect(() => {
    const assetIds = [
      ...users.flatMap((user) =>
      (user.portfolioCollections || []).flatMap((collection) =>
        (collection.photos || [])
          .map((photo) => photo.assetId)
          .filter(Boolean),
      ),
      ),
      ...publicPhotographerProfiles.flatMap((profile) =>
        (profile?.photographerProfile?.portfolioCollections || []).flatMap((collection) =>
          (collection.photos || [])
            .map((photo) => photo.assetId)
            .filter(Boolean),
        ),
      ),
    ]

    if (!assetIds.length) {
      setStoredPortfolioImages({})
      return
    }

    let isCancelled = false

    loadPortfolioImages([...new Set(assetIds)])
      .then((imagesMap) => {
        if (!isCancelled) {
          setStoredPortfolioImages(imagesMap)
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setStoredPortfolioImages({})
        }
      })

    return () => {
      isCancelled = true
    }
  }, [publicPhotographerProfiles, users])

  useEffect(() => {
    if (!canManagePortfolio || !currentUser?.id) {
      return
    }

    const ownedAssetIds = (currentPhotographerCollections || []).flatMap((collection) =>
      (collection.photos || []).map((photo) => photo.assetId).filter(Boolean),
    )

    if (!ownedAssetIds.length) {
      return
    }

    let isCancelled = false

    repairPortfolioImages(ownedAssetIds, currentUser.id)
      .then((imagesMap) => {
        if (!isCancelled && Object.keys(imagesMap || {}).length) {
          setStoredPortfolioImages((current) => ({
            ...current,
            ...imagesMap,
          }))
        }
      })
      .catch(() => {
        // Leave existing UI state intact if repair fails.
      })

    return () => {
      isCancelled = true
    }
  }, [canManagePortfolio, currentPhotographerCollections, currentUser?.id])

  const photographerRows = useMemo(() => {
    const usersById = new Map(users.map((user) => [user.id, user]))

    const userBackedRows = users
      .filter((user) => user.role === 'photographer' && (user.portfolioCollections || []).length)
      .flatMap((user) => {
        const linkedCreator = creators.find(
          (creator) =>
            creator.id === user.linkedCreatorId ||
            creator.userId === user.id ||
            creator.name.toLowerCase() === user.name?.toLowerCase(),
        )

        return (user.portfolioCollections || []).map((collection) => ({
          collectionId: collection.id,
          ownerUserId: user.id,
          isEditable: currentUser?.id === user.id,
          name: collection.title,
          description: collection.description || '',
          photographerNames: [user.name].filter(Boolean),
          photos: (collection.photos || [])
            .map((photo, index) =>
              buildUploadedPhotoCard({
                photo,
                index,
                collectionTitle: collection.title,
                photographerUser: user,
                linkedCreator,
                storedPortfolioImages,
              }),
            )
            .filter(Boolean),
        }))
      })

    const existingCollectionKeys = new Set(
      userBackedRows.map((row) => `${row.ownerUserId || ''}:${row.collectionId || row.name}`),
    )

    const publicOnlyRows = publicPhotographerProfiles.flatMap((profile) => {
      const ownerUserId = profile.userId || ''

      if (usersById.has(ownerUserId)) {
        return []
      }

      const photographerUser = {
        id: ownerUserId,
        name: profile.name,
        profileImageUrl: profile.profileImageUrl || profile.photographerProfile?.profilePhoto || '',
        photographerProfile: profile.photographerProfile || {},
      }
      const linkedCreator = creators.find(
        (creator) =>
          creator.userId === ownerUserId ||
          creator.id === ownerUserId ||
          creator.name.toLowerCase() === String(profile.name || '').toLowerCase(),
      )

      return (profile?.photographerProfile?.portfolioCollections || [])
        .filter((collection) => !existingCollectionKeys.has(`${ownerUserId}:${collection.id || collection.title}`))
        .map((collection) => ({
          collectionId: collection.id,
          ownerUserId,
          isEditable: currentUser?.id === ownerUserId,
          name: collection.title,
          description: collection.description || '',
          photographerNames: [profile.name].filter(Boolean),
          photos: (collection.photos || [])
            .map((photo, index) =>
              buildUploadedPhotoCard({
                photo,
                index,
                collectionTitle: collection.title,
                photographerUser,
                linkedCreator,
                storedPortfolioImages,
              }),
            )
            .filter(Boolean),
        }))
    })

    return [...userBackedRows, ...publicOnlyRows]
  }, [creators, currentUser?.id, publicPhotographerProfiles, storedPortfolioImages, users])

  const allRows = useMemo(
    () => (currentUser?.role === 'photographer'
      ? photographerRows.filter((row) => row.isEditable)
      : photographerRows),
    [currentUser?.role, photographerRows],
  )

  const groupedRows = useMemo(() => {
    if (canManagePortfolio) {
      return allRows
    }

    const rowsByCategory = new Map()

    allRows.forEach((row) => {
      const normalizedName = String(row.name || '').trim()
      const groupKey = normalizedName.toLowerCase()

      if (!groupKey) {
        return
      }

      const existingRow = rowsByCategory.get(groupKey)

      if (!existingRow) {
        rowsByCategory.set(groupKey, {
          ...row,
          photographerNames: [...new Set(row.photographerNames || [])],
          photos: [...(row.photos || [])],
        })
        return
      }

      rowsByCategory.set(groupKey, {
        ...existingRow,
        description: existingRow.description || row.description || '',
        photographerNames: [
          ...new Set([...(existingRow.photographerNames || []), ...(row.photographerNames || [])]),
        ],
        photos: [...(existingRow.photos || []), ...(row.photos || [])],
      })
    })

    return Array.from(rowsByCategory.values())
  }, [allRows, canManagePortfolio])
  const publicCategoryOptions = useMemo(() => {
    if (canManagePortfolio) {
      return ['All']
    }

    const categories = []

    groupedRows.forEach((row) => {
      const name = String(row.name || '').trim()

      if (!name) {
        return
      }

      if (!categories.some((item) => item.toLowerCase() === name.toLowerCase())) {
        categories.push(name)
      }
    })

    return ['All', ...categories]
  }, [groupedRows, canManagePortfolio])
  const visibleRows = useMemo(() => {
    if (canManagePortfolio || selectedCategory === 'All') {
      return groupedRows
    }

    return groupedRows.filter((row) => String(row.name || '').toLowerCase() === selectedCategory.toLowerCase())
  }, [groupedRows, canManagePortfolio, selectedCategory])

  function handleSelectFiles(event) {
    const files = Array.from(event.target.files || [])

    if (!files.length) {
      return
    }

    setUploadMessage('')

    Promise.all(files.map((file) => compressImageFile(file)))
      .then((images) => {
        const uploadedImages = images.filter(Boolean)
        setPendingImages((current) => [...current, ...uploadedImages])
        setUploadMessage(
          uploadedImages.length
            ? `${uploadedImages.length} ${uploadedImages.length === 1 ? 'photo is' : 'photos are'} ready for this category.`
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

  function removePendingImage(imageUrl) {
    setPendingImages((current) => current.filter((item) => item !== imageUrl))
  }

  async function handleSavePortfolioGroup() {
    const normalizedTitle = collectionTitle.trim()

    if (!normalizedTitle || !pendingImages.length) {
      setUploadMessage('Add a category title and at least one photo before saving.')
      return
    }

    try {
      const savedAssetIds = await Promise.all(
        pendingImages.map((image) => savePortfolioImage(image, currentUser?.id)),
      )
      const nextCollection = {
        id: `portfolio-collection-${Date.now()}`,
        title: normalizedTitle,
        description: collectionDescription.trim(),
        createdAt: new Date().toISOString(),
        photos: savedAssetIds.map((assetId, index) => ({
          id: `portfolio-photo-${Date.now()}-${index}`,
          assetId,
          previewUrl: pendingImages[index] || '',
        })),
      }

      const nextCollections = [...(currentUser?.portfolioCollections || []), nextCollection]
      await updatePortfolioCollections(nextCollections)
      setCollectionTitle('')
      setCollectionDescription('')
      setPendingImages([])
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      setUploaderResetKey((current) => current + 1)
      setUploadMessage('Portfolio row added successfully.')
    } catch {
      setUploadMessage('We could not save this portfolio row. Try fewer or smaller photos.')
    }
  }

  async function handleDeleteCollection(collectionId) {
    const collectionToDelete = currentPhotographerCollections.find((collection) => collection.id === collectionId)
    const nextCollections = currentPhotographerCollections.filter((collection) => collection.id !== collectionId)
    const assetIdsToDelete = (collectionToDelete?.photos || []).map((photo) => photo.assetId).filter(Boolean)

    try {
      await deletePortfolioImages(assetIdsToDelete, currentUser?.id)
    } catch {
      // Ignore cleanup failures so the row can still be removed from the UI.
    }

    try {
      await updatePortfolioCollections(nextCollections)
      setUploadMessage('Portfolio row removed successfully')
    } catch {
      setUploadMessage('We could not remove this portfolio row right now. Please try again.')
    }
  }

  function handleDragStart(collectionId) {
    setDraggedCollectionId(collectionId)
  }

  async function handleDropOnCollection(targetCollectionId) {
    if (!draggedCollectionId || draggedCollectionId === targetCollectionId) {
      setDraggedCollectionId('')
      return
    }

    const currentIndex = currentPhotographerCollections.findIndex((collection) => collection.id === draggedCollectionId)
    const targetIndex = currentPhotographerCollections.findIndex((collection) => collection.id === targetCollectionId)

    if (currentIndex === -1 || targetIndex === -1) {
      setDraggedCollectionId('')
      return
    }

    const nextCollections = [...currentPhotographerCollections]
    const [movedCollection] = nextCollections.splice(currentIndex, 1)
    nextCollections.splice(targetIndex, 0, movedCollection)

    try {
      await updatePortfolioCollections(nextCollections)
      setUploadMessage('Portfolio row order updated')
    } catch {
      setUploadMessage('We could not update the portfolio row order right now. Please try again.')
    } finally {
      setDraggedCollectionId('')
    }
  }

  function handleDragOverCollection(event) {
    event.preventDefault()
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      {!canManagePortfolio && isPublicEventPage ? (
        <section className="overflow-hidden rounded-[2.8rem] border border-[color:var(--color-stroke)] bg-[linear-gradient(135deg,rgba(255,255,255,0.9),rgba(255,247,238,0.72))] px-6 py-8 shadow-[0_24px_70px_rgba(73,56,37,0.08)] sm:px-8 lg:px-10">
          <div className="max-w-4xl">
            <SectionHeading
              eyebrow="Event Showcase"
              title="Explore event photos on PhotoMatch."
              description="Browse real galleries and discover each photographer's style."
            />
          </div>

          {publicCategoryOptions.length > 1 ? (
            <div className="mt-8 flex flex-wrap gap-3">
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
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">Photographer Uploads</p>
            <h2 className="mt-4 font-display text-4xl leading-tight text-ink sm:text-5xl">Build your own portfolio rows.</h2>
            <p className="mt-4 text-sm leading-8 text-soft-ink sm:text-base">
              Group your photos under one category title, upload the images you want, and PhotoMatch will display them as a dedicated row for clients to browse.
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
                  placeholder="Example: Campus graduation stories"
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
                {pendingImages.map((imageUrl) => (
                  <div key={imageUrl} className="relative overflow-hidden rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-white">
                    <img src={imageUrl} alt="Pending portfolio upload" className="h-48 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePendingImage(imageUrl)}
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

      <div className={`${canManagePortfolio ? 'mt-12' : 'mt-10'} space-y-12`}>
        {visibleRows.length ? (
          visibleRows.map((row) => (
            <EventShowcaseRow
              key={row.collectionId || row.name}
              row={row}
              onDeleteRow={row.isEditable ? handleDeleteCollection : undefined}
              onDragStartRow={row.isEditable ? handleDragStart : undefined}
              onDragOverRow={row.isEditable ? handleDragOverCollection : undefined}
              onDropRow={row.isEditable ? handleDropOnCollection : undefined}
              onDragEndRow={row.isEditable ? () => setDraggedCollectionId('') : undefined}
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
    </div>
  )
}

export default PortfolioPage

const inputClassName =
  'w-full rounded-full border border-[color:var(--color-stroke)] bg-[#fffdf9] px-5 py-3 text-sm text-ink outline-none transition focus:border-gold'

function buildUploadedPhotoCard({
  photo,
  index,
  collectionTitle,
  photographerUser,
  linkedCreator,
  storedPortfolioImages,
}) {
  const photographerName = photographerUser.name
  const creatorCategories = linkedCreator?.eventCategories || []
  const specialty = creatorCategories.length ? creatorCategories.join(', ') : collectionTitle
  const profileImage =
    photographerUser.profileImageUrl ||
    linkedCreator?.imageUrl ||
    '/default-user-profile.jpeg'
  const image = photo.image || (photo.assetId ? storedPortfolioImages[photo.assetId] : '')
    || photo.previewUrl

  if (!image) {
    return null
  }

  return {
    image,
    title: `${collectionTitle} ${index + 1}`,
    photographer: photographerName,
    role: buildPhotographerRole(linkedCreator?.serviceType),
    location: linkedCreator?.location || 'Singapore',
    specialty,
    whatTheyDo:
      linkedCreator?.bio ||
      `${photographerName} uploaded this set to show clients the look and feel of this shoot category.`,
    profileImage,
    rating: linkedCreator?.rating || 4.8,
    experienceYears: 5 + (index % 4),
    instagramUrl: `https://instagram.com/${slugifyName(photographerName)}`,
    portfolioUrl: '#',
  }
}

function buildPhotographerRole(serviceType) {
  if (serviceType === 'Videography') {
    return 'Videographer'
  }

  if (serviceType === 'Photo + Video') {
    return 'Photo + Video Creator'
  }

  return 'Photographer'
}

function slugifyName(name) {
  return (name || 'photomatchcreator')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      const image = new Image()

      image.onload = () => {
        try {
          const primaryPass = encodeCompressedImage(image, 900, 0.58)
          const finalPass =
            primaryPass.length > 180000
              ? encodeCompressedImage(image, 700, 0.46)
              : primaryPass

          resolve(finalPass)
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

function encodeCompressedImage(image, longestSide, quality) {
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, longestSide / Math.max(image.width, image.height))

  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))

  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Could not prepare image canvas.')
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/webp', quality)
}
