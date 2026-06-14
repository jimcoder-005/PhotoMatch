const defaultProfilePhoto = '/default-user-profile.jpeg'
const defaultCoverPhoto = defaultProfilePhoto

function isMeaningfulValue(value) {
  if (Array.isArray(value)) {
    return value.some(Boolean)
  }

  if (typeof value === 'string') {
    return value.trim() !== ''
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0
  }

  return Boolean(value)
}

function pickMeaningfulValue(...values) {
  for (const value of values) {
    if (isMeaningfulValue(value)) {
      return value
    }
  }

  return values.at(-1)
}

function sanitizeList(value) {
  return Array.isArray(value) ? value.filter(Boolean) : []
}

function buildCombinedSpecialties(profile = {}) {
  const presetSpecialties = sanitizeList(profile.specialties)
  const customSpecialties = sanitizeList(profile.customSpecialties)
  const combinedSpecialties = []

  ;[...presetSpecialties, ...customSpecialties].forEach((specialty) => {
    const normalizedSpecialty = typeof specialty === 'string' ? specialty.trim() : ''

    if (!normalizedSpecialty) {
      return
    }

    if (!combinedSpecialties.some((item) => item.toLowerCase() === normalizedSpecialty.toLowerCase())) {
      combinedSpecialties.push(normalizedSpecialty)
    }
  })

  return combinedSpecialties
}

function parseStyles(styleValue) {
  if (Array.isArray(styleValue)) {
    return styleValue.filter(Boolean)
  }

  if (typeof styleValue === 'string') {
    return styleValue
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  }

  return []
}

function getPortfolioImages(user) {
  return sanitizeList(user?.portfolioCollections).flatMap((collection) =>
    sanitizeList(collection?.photos).map((photo) => photo?.url || photo?.previewUrl || photo?.src).filter(Boolean),
  )
}

function getHashOffset(value = '') {
  return value.split('').reduce((total, character) => total + character.charCodeAt(0), 0) % 30
}

function inferDeliverables(user) {
  const visiblePackages = sanitizeList(user?.photographerPackages).filter((item) => item?.isVisible)
  const firstPackage = visiblePackages[0] || null
  const deliverables = []

  if (firstPackage?.editedPhotos) {
    deliverables.push('Edited photos')
  }
  if (firstPackage?.rawPhotosIncluded) {
    deliverables.push('Raw photos')
  }
  if (firstPackage?.onlineGalleryIncluded) {
    deliverables.push('Online gallery')
  }
  if (firstPackage?.photoAlbumIncluded) {
    deliverables.push('Photo album')
  }
  if (firstPackage?.videoHighlightIncluded) {
    deliverables.push('Short video')
  }

  return deliverables.length ? deliverables : ['Edited photos']
}

function inferServiceType(user) {
  const visiblePackages = sanitizeList(user?.photographerPackages).filter((item) => item?.isVisible)
  const hasVideo =
    visiblePackages.some((item) => item?.videoHighlightIncluded) ||
    parseStyles(user?.photographerProfile?.photographyStyle).some((style) => /video/i.test(style))

  return hasVideo ? 'Photo + Video' : 'Photography'
}

function getPhotographerReviews(user) {
  return sanitizeList(user?.receivedReviews)
}

function getAverageRating(reviews = [], fallback = 5) {
  const numericRatings = reviews
    .map((review) => Number(review?.rating || 0))
    .filter((rating) => Number.isFinite(rating) && rating > 0)

  if (!numericRatings.length) {
    return fallback
  }

  return Math.round((numericRatings.reduce((total, rating) => total + rating, 0) / numericRatings.length) * 10) / 10
}

export function buildPhotographerDirectoryEntry(user) {
  if (!user || user.role !== 'photographer') {
    return null
  }

  const profile = user.photographerProfile || {}
  const portfolioImages = getPortfolioImages(user)
  const specialties = buildCombinedSpecialties(profile)
  const styles = parseStyles(profile.photographyStyle)
  const reviews = getPhotographerReviews(user)
  const profilePhoto = user.profileImageUrl || profile.profilePhoto || defaultProfilePhoto
  const coverPhoto = profile.coverPhoto || portfolioImages[0] || profilePhoto || defaultCoverPhoto
  const startingPrice = Number(profile.startingPrice || profile.minPrice || 0)
  const offsetSeed = getHashOffset(user.id || user.email || user.name || '')

  return {
    id: user.id,
    userId: user.id,
    linkedUser: user,
    linkedCreatorId: user.linkedCreatorId || null,
    name: profile.name || user.name || 'Photographer',
    serviceType: inferServiceType(user),
    eventCategories: specialties.length ? specialties : ['General Photography'],
    styles: styles.length ? styles : ['Professional'],
    location: profile.location || 'Singapore',
    bio: profile.bio || '',
    imageUrl: profilePhoto,
    profilePhoto,
    coverPhoto,
    portfolioRowImages: portfolioImages,
    portfolioSamples: portfolioImages.length ? portfolioImages : [coverPhoto, profilePhoto].filter(Boolean),
    startingPrice: Number.isFinite(startingPrice) && startingPrice > 0 ? startingPrice : 0,
    rating: getAverageRating(reviews, 5),
    lat: 1.29 + offsetSeed / 1000,
    lng: 103.82 + offsetSeed / 1000,
    tagline: profile.tagline || `${specialties[0] || 'Photography'} Photographer`,
    languages: profile.languages || '',
    photographyStyle: profile.photographyStyle || styles.join(', '),
    yearsExperience: profile.yearsExperience || '',
    completedShoots: profile.completedShoots || '',
    minimumBookingNotice: profile.minimumBookingNotice || '',
    blockedDates: Array.isArray(user?.blockedDates) ? user.blockedDates : [],
    bookedDates: Array.isArray(user?.bookings)
      ? [...new Set(user.bookings.filter((booking) => booking?.status !== 'cancelled').map((booking) => booking?.shootDate).filter(Boolean))]
      : [],
    instagram: profile.instagram || '',
    website: profile.website || '',
    supportedDeliverables: inferDeliverables(user),
    availabilityDays: ['weekdays', 'weekends'],
    timeSlots: ['morning', 'afternoon', 'evening'],
    specialty: specialties[0] || 'Photography coverage',
  }
}

function buildPublicProfileDirectoryEntry(profile) {
  const profileData = profile?.photographerProfile || {}
  const specialties = buildCombinedSpecialties(profileData)
  const styles = parseStyles(profileData.photographyStyle)
  const profilePhoto = profile.profileImageUrl || profileData.profilePhoto || defaultProfilePhoto
  const portfolioSamples = sanitizeList(profileData.portfolioCollections).flatMap((collection) =>
    sanitizeList(collection?.photos).map((photo) => photo?.url || photo?.previewUrl || photo?.src).filter(Boolean),
  )
  const coverPhoto = profileData.coverPhoto || portfolioSamples[0] || profilePhoto || defaultCoverPhoto
  const startingPrice = Number(profileData.startingPrice || profileData.minPrice || 0)
  const offsetSeed = getHashOffset(profile.userId || profile.email || profile.name || '')

  return {
    id: profile.userId || profile.email || profile.name,
    userId: profile.userId || '',
    linkedCreatorId: profile.linkedCreatorId || null,
    name: profileData.name || profile.name || 'Photographer',
    serviceType: 'Photography',
    eventCategories: specialties.length ? specialties : ['General Photography'],
    styles: styles.length ? styles : ['Professional'],
    location: profileData.location || 'Singapore',
    bio: profileData.bio || '',
    imageUrl: profilePhoto,
    profilePhoto,
    coverPhoto,
    portfolioRowImages: portfolioSamples,
    portfolioSamples: portfolioSamples.length ? portfolioSamples : [coverPhoto, profilePhoto].filter(Boolean),
    startingPrice: Number.isFinite(startingPrice) && startingPrice > 0 ? startingPrice : 0,
    rating: 5,
    lat: 1.29 + offsetSeed / 1000,
    lng: 103.82 + offsetSeed / 1000,
    tagline: profileData.tagline || `${specialties[0] || 'Photography'} Photographer`,
    languages: profileData.languages || '',
    photographyStyle: profileData.photographyStyle || styles.join(', '),
    yearsExperience: profileData.yearsExperience || '',
    completedShoots: profileData.completedShoots || '',
    minimumBookingNotice: profileData.minimumBookingNotice || '',
    blockedDates: Array.isArray(profileData.blockedDates) ? profileData.blockedDates : [],
    bookedDates: Array.isArray(profileData.bookedDates) ? profileData.bookedDates : [],
    instagram: profileData.instagram || '',
    website: profileData.website || '',
    supportedDeliverables: ['Edited photos'],
    availabilityDays: ['weekdays', 'weekends'],
    timeSlots: ['morning', 'afternoon', 'evening'],
    specialty: specialties[0] || 'Photography coverage',
  }
}

function mergeDirectoryEntries(baseEntry, publicEntry) {
  if (!baseEntry) {
    return publicEntry
  }

  if (!publicEntry) {
    return baseEntry
  }

  return {
    ...baseEntry,
    ...publicEntry,
    linkedUser: baseEntry.linkedUser,
    id: baseEntry.id || publicEntry.id,
    userId: baseEntry.userId || publicEntry.userId,
    linkedCreatorId: pickMeaningfulValue(publicEntry.linkedCreatorId, baseEntry.linkedCreatorId, null),
    name: pickMeaningfulValue(publicEntry.name, baseEntry.name, 'Photographer'),
    serviceType: pickMeaningfulValue(publicEntry.serviceType, baseEntry.serviceType, 'Photography'),
    eventCategories: isMeaningfulValue(publicEntry.eventCategories) ? publicEntry.eventCategories : baseEntry.eventCategories,
    styles: isMeaningfulValue(publicEntry.styles) ? publicEntry.styles : baseEntry.styles,
    location: pickMeaningfulValue(publicEntry.location, baseEntry.location, 'Singapore'),
    bio: pickMeaningfulValue(publicEntry.bio, baseEntry.bio, ''),
    imageUrl: pickMeaningfulValue(publicEntry.imageUrl, baseEntry.imageUrl, defaultProfilePhoto),
    profilePhoto: pickMeaningfulValue(publicEntry.profilePhoto, baseEntry.profilePhoto, defaultProfilePhoto),
    coverPhoto: pickMeaningfulValue(publicEntry.coverPhoto, baseEntry.coverPhoto, defaultCoverPhoto),
    portfolioRowImages: isMeaningfulValue(publicEntry.portfolioRowImages)
      ? publicEntry.portfolioRowImages
      : baseEntry.portfolioRowImages,
    portfolioSamples: isMeaningfulValue(publicEntry.portfolioSamples) ? publicEntry.portfolioSamples : baseEntry.portfolioSamples,
    startingPrice: pickMeaningfulValue(publicEntry.startingPrice, baseEntry.startingPrice, 0),
    tagline: pickMeaningfulValue(publicEntry.tagline, baseEntry.tagline, ''),
    languages: pickMeaningfulValue(publicEntry.languages, baseEntry.languages, ''),
    photographyStyle: pickMeaningfulValue(publicEntry.photographyStyle, baseEntry.photographyStyle, ''),
    yearsExperience: pickMeaningfulValue(publicEntry.yearsExperience, baseEntry.yearsExperience, ''),
    completedShoots: pickMeaningfulValue(publicEntry.completedShoots, baseEntry.completedShoots, ''),
    minimumBookingNotice: pickMeaningfulValue(publicEntry.minimumBookingNotice, baseEntry.minimumBookingNotice, ''),
    blockedDates: isMeaningfulValue(publicEntry.blockedDates) ? publicEntry.blockedDates : baseEntry.blockedDates,
    bookedDates: isMeaningfulValue(publicEntry.bookedDates) ? publicEntry.bookedDates : baseEntry.bookedDates,
    instagram: pickMeaningfulValue(publicEntry.instagram, baseEntry.instagram, ''),
    website: pickMeaningfulValue(publicEntry.website, baseEntry.website, ''),
    specialty: pickMeaningfulValue(publicEntry.specialty, baseEntry.specialty, 'Photography coverage'),
  }
}

export function getMarketplacePhotographers(users = [], publicProfiles = []) {
  const userEntries = users
    .filter((user) => user?.role === 'photographer')
    .map(buildPhotographerDirectoryEntry)
    .filter(Boolean)
  const userEntriesById = new Map(userEntries.map((entry) => [entry.userId || entry.id, entry]))
  const mergedEntries = userEntries.map((entry) => {
    const matchingPublicProfile = publicProfiles.find((profile) => (profile.userId || profile.email || profile.name) === (entry.userId || entry.id))
    return mergeDirectoryEntries(entry, matchingPublicProfile ? buildPublicProfileDirectoryEntry(matchingPublicProfile) : null)
  })

  const mergedIds = new Set(mergedEntries.map((entry) => entry.userId || entry.id))
  const publicOnlyEntries = publicProfiles
    .filter((profile) => !mergedIds.has(profile.userId || profile.email || profile.name))
    .map(buildPublicProfileDirectoryEntry)
    .filter(Boolean)

  return [...mergedEntries, ...publicOnlyEntries]
}

export function findMarketplacePhotographer(users = [], photographerId = '', publicProfiles = []) {
  return getMarketplacePhotographers(users, publicProfiles).find((photographer) => photographer.id === photographerId) || null
}
