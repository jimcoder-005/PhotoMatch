const defaultProfilePhoto = '/default-user-profile.jpeg'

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

function buildCombinedSpecialties(savedProfile = {}, creator = {}) {
  const presetSpecialties = Array.isArray(savedProfile.specialties) ? savedProfile.specialties : []
  const customSpecialties = Array.isArray(savedProfile.customSpecialties) ? savedProfile.customSpecialties : []
  const fallbackSpecialties = Array.isArray(creator.eventCategories) ? creator.eventCategories : []
  const combinedSpecialties = []

  ;[...presetSpecialties, ...customSpecialties, ...fallbackSpecialties].forEach((specialty) => {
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

function getPhotographerReviews(user) {
  return Array.isArray(user?.receivedReviews) ? user.receivedReviews.filter(Boolean) : []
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

export function getLinkedPhotographerUser(users, creator) {
  if (creator?.linkedUser) {
    return creator.linkedUser
  }

  return (
    users.find(
      (user) =>
        user.role === 'photographer' &&
        (
          user.id === creator?.userId ||
          user.linkedCreatorId === creator.id ||
          user.name?.toLowerCase() === creator.name?.toLowerCase()
        ),
    ) || null
  )
}

export function getPhotographerPublicProfile(creator, users = []) {
  const linkedUser = getLinkedPhotographerUser(users, creator)
  const savedProfile = linkedUser?.photographerProfile || {}
  const reviews = getPhotographerReviews(linkedUser)
  const specialties = buildCombinedSpecialties(savedProfile, creator)
  const coverPhoto = pickMeaningfulValue(savedProfile.coverPhoto, creator.coverPhoto, creator.portfolioSamples?.[0], creator.imageUrl, defaultProfilePhoto)
  const profilePhoto = pickMeaningfulValue(creator.profilePhoto, linkedUser?.profileImageUrl, savedProfile.profilePhoto, creator.imageUrl, defaultProfilePhoto)
  const photographyStyle = pickMeaningfulValue(savedProfile.photographyStyle, (creator.styles || []).join(', '), '')

  return {
    id: creator.id,
    linkedUser,
    coverPhoto,
    profilePhoto,
    name: pickMeaningfulValue(savedProfile.name, linkedUser?.name, creator.name, 'Photographer'),
    tagline: pickMeaningfulValue(savedProfile.tagline, creator.tagline, `${specialties[0] || creator.serviceType} Photographer`),
    location: pickMeaningfulValue(savedProfile.location, creator.location, 'Singapore'),
    languages: pickMeaningfulValue(savedProfile.languages, creator.languages, ''),
    bio: pickMeaningfulValue(savedProfile.bio, creator.bio, ''),
    photographyStyle,
    yearsExperience: pickMeaningfulValue(savedProfile.yearsExperience, creator.yearsExperience, ''),
    completedShoots: pickMeaningfulValue(savedProfile.completedShoots, creator.completedShoots, ''),
    specialties: specialties.length ? specialties : creator.eventCategories || [],
    startingPrice: toNumberOrFallback(savedProfile.startingPrice, creator.startingPrice),
    minPrice: toNumberOrFallback(savedProfile.minPrice, savedProfile.startingPrice || creator.startingPrice),
    maxPrice: toNumberOrFallback(savedProfile.maxPrice, savedProfile.startingPrice || creator.startingPrice),
    travelAvailable: Boolean(savedProfile.travelAvailable),
    overseasAvailable: Boolean(savedProfile.overseasAvailable),
    minimumBookingNotice: pickMeaningfulValue(savedProfile.minimumBookingNotice, creator.minimumBookingNotice, ''),
    blockedDates: Array.isArray(savedProfile.blockedDates)
      ? savedProfile.blockedDates
      : Array.isArray(creator.blockedDates)
        ? creator.blockedDates
        : [],
    bookedDates: Array.isArray(savedProfile.bookedDates)
      ? savedProfile.bookedDates
      : Array.isArray(creator.bookedDates)
        ? creator.bookedDates
        : [],
    email: pickMeaningfulValue(savedProfile.email, linkedUser?.email, creator.email, ''),
    phone: pickMeaningfulValue(savedProfile.phone, linkedUser?.phone, creator.phone, ''),
    instagram: pickMeaningfulValue(savedProfile.instagram, creator.instagram, ''),
    website: pickMeaningfulValue(savedProfile.website, creator.website, ''),
    tiktok: savedProfile.tiktok || '',
    youtube: savedProfile.youtube || '',
    behance: savedProfile.behance || '',
    rating: getAverageRating(reviews, creator.rating),
    reviews,
    serviceType: creator.serviceType,
    styles: parseStyles(photographyStyle, creator.styles || []),
    updatedAt: savedProfile.updatedAt || '',
  }
}

function toNumberOrFallback(value, fallback) {
  const parsedValue = Number(value)
  return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : fallback
}

function parseStyles(styleText, fallbackStyles) {
  if (!styleText) {
    return fallbackStyles
  }

  const splitStyles = styleText
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

  return splitStyles.length ? splitStyles : fallbackStyles
}
