import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { fetchAppUsers, findLegacyLoginUser, repairAppUserIdentity, upsertAppUsers } from '../lib/appUsers'
import {
  buildPhotographerPublicProfileRecord,
  fetchPhotographerPublicProfile,
  fetchPhotographerPublicProfiles,
  upsertPhotographerPublicProfile,
} from '../lib/photographerPublicProfiles'
import { createJobRequest, deleteJobRequest, fetchJobRequests, upsertJobRequests } from '../lib/jobRequests'
import { supabase } from '../lib/supabase'

const USERS_KEY = 'photomatch_users'
const CURRENT_USER_KEY = 'photomatch_current_user_id'
const REQUEST_STAGES = ['Quoting', 'Shoot Prep', 'Finished']
const DEMO_CREATOR_ID_PREFIX = 'creator-'
const REMOVED_LEGACY_ACCOUNT_NAMES = new Set(['jack', 'jimmy'])
const PHOTOGRAPHER_PROFILE_COMPLETENESS_KEYS = [
  'profilePhoto',
  'coverPhoto',
  'name',
  'tagline',
  'location',
  'languages',
  'bio',
  'photographyStyle',
  'yearsExperience',
  'completedShoots',
  'specialties',
  'customSpecialties',
  'startingPrice',
  'minimumBookingNotice',
  'minimumBookingNoticeValue',
  'minimumBookingNoticeUnit',
  'email',
  'phone',
  'instagram',
  'website',
  'portfolioCollections',
]

const AuthContext = createContext(null)

function isDemoCreatorId(value) {
  return typeof value === 'string' && value.startsWith(DEMO_CREATOR_ID_PREFIX)
}

function sanitizeLoadedUsers(users) {
  if (!Array.isArray(users)) {
    return []
  }

  return users
    .filter((user) => !REMOVED_LEGACY_ACCOUNT_NAMES.has(String(user?.name || '').trim().toLowerCase()))
    .map((user) => {
    const shortlistedCreatorIds = (user.shortlistedCreatorIds || []).filter((creatorId) => !isDemoCreatorId(creatorId))
    const smartMatchRequests = (user.smartMatchRequests || []).filter((request) => {
      const matchedCreatorIds = Array.isArray(request?.matchedCreatorIds) ? request.matchedCreatorIds : []

      if (!matchedCreatorIds.length) {
        return true
      }

      return matchedCreatorIds.some((creatorId) => !isDemoCreatorId(creatorId))
    })
    const conversations = (user.conversations || []).filter(
      (conversation) => !isDemoCreatorId(conversation?.photographerId),
    )
    const quoteRequests = (user.quoteRequests || []).filter(
      (request) => !isDemoCreatorId(request?.photographerId),
    )
    const bookings = (user.bookings || []).filter(
      (booking) => !isDemoCreatorId(booking?.photographerId),
    )
    const linkedCreatorId = isDemoCreatorId(user.linkedCreatorId) ? null : user.linkedCreatorId

      return {
        ...user,
        linkedCreatorId,
        shortlistedCreatorIds,
        smartMatchRequests,
        quoteRequests,
        conversations,
        bookings,
      }
    })
}

function mergePhotographerProfileIntoUser(user, remoteProfile) {
  if (!user || user.role !== 'photographer' || !remoteProfile) {
    return user
  }

  const localProfile = user.photographerProfile || {}
  const remotePhotographerProfile = remoteProfile.photographerProfile || {}
  const localPortfolioCollections = Array.isArray(user.portfolioCollections)
    ? user.portfolioCollections
    : Array.isArray(localProfile.portfolioCollections)
      ? localProfile.portfolioCollections
      : []
  const remotePortfolioCollections = Array.isArray(remotePhotographerProfile.portfolioCollections)
    ? remotePhotographerProfile.portfolioCollections
    : []
  const nextName = pickMeaningfulValue(
    remoteProfile.name,
    remotePhotographerProfile.name,
    localProfile.name,
    user.name,
    '',
  )
  const nextEmail = pickMeaningfulValue(
    remoteProfile.email,
    remotePhotographerProfile.email,
    localProfile.email,
    user.email,
    '',
  )
  const nextPhone = pickMeaningfulValue(
    remoteProfile.phone,
    remotePhotographerProfile.phone,
    localProfile.phone,
    user.phone,
    '',
  )
  const nextProfileImageUrl = pickMeaningfulValue(
    remoteProfile.profileImageUrl,
    remotePhotographerProfile.profilePhoto,
    user.profileImageUrl,
    localProfile.profilePhoto,
    '',
  )

  const nextUser = {
    ...user,
    name: nextName,
    email: nextEmail,
    phone: nextPhone,
    profileImageUrl: nextProfileImageUrl,
    portfolioCollections:
      remotePortfolioCollections.length >= localPortfolioCollections.length
        ? remotePortfolioCollections
        : localPortfolioCollections,
    photographerProfile: {
      ...mergeMeaningfulObject(localProfile, remotePhotographerProfile),
      name: nextName,
      email: nextEmail,
      phone: nextPhone,
      profilePhoto: nextProfileImageUrl,
      portfolioCollections:
        remotePortfolioCollections.length >= localPortfolioCollections.length
          ? remotePortfolioCollections
          : localPortfolioCollections,
    },
  }

  const hasChanged =
    JSON.stringify(user.photographerProfile || {}) !== JSON.stringify(nextUser.photographerProfile || {}) ||
    user.name !== nextUser.name ||
    user.email !== nextUser.email ||
    user.phone !== nextUser.phone ||
    (user.profileImageUrl || '') !== (nextUser.profileImageUrl || '')

  return hasChanged ? nextUser : user
}

function isMeaningfulProfileValue(value) {
  if (Array.isArray(value)) {
    return value.some((item) => isMeaningfulProfileValue(item))
  }

  if (typeof value === 'string') {
    return value.trim() !== ''
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0
  }

  if (typeof value === 'boolean') {
    return true
  }

  if (value && typeof value === 'object') {
    return Object.keys(value).length > 0
  }

  return Boolean(value)
}

function pickMeaningfulValue(...values) {
  for (const value of values) {
    if (isMeaningfulProfileValue(value)) {
      return value
    }
  }

  return values.at(-1)
}

function mergeMeaningfulObject(base = {}, incoming = {}) {
  const nextValue = { ...base }

  Object.entries(incoming || {}).forEach(([key, value]) => {
    if (isMeaningfulProfileValue(value)) {
      nextValue[key] = value
    }
  })

  return nextValue
}

function extractPhotographerProfileSnapshot(userOrProfile) {
  if (!userOrProfile) {
    return { name: '', email: '', phone: '', profilePhoto: '' }
  }

  return {
    ...(userOrProfile.photographerProfile || {}),
    name: pickMeaningfulValue(userOrProfile.photographerProfile?.name, userOrProfile.name, ''),
    email: pickMeaningfulValue(userOrProfile.photographerProfile?.email, userOrProfile.email, ''),
    phone: pickMeaningfulValue(userOrProfile.photographerProfile?.phone, userOrProfile.phone, ''),
    profilePhoto: pickMeaningfulValue(
      userOrProfile.photographerProfile?.profilePhoto,
      userOrProfile.profileImageUrl,
      '',
    ),
  }
}

function getPhotographerProfileCompletenessScore(userOrProfile) {
  const profile = extractPhotographerProfileSnapshot(userOrProfile)

  return PHOTOGRAPHER_PROFILE_COMPLETENESS_KEYS.reduce((total, key) => {
    return total + (isMeaningfulProfileValue(profile[key]) ? 1 : 0)
  }, 0)
}

function readUsers() {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    return sanitizeLoadedUsers(JSON.parse(window.localStorage.getItem(USERS_KEY) || '[]'))
  } catch {
    return []
  }
}

function readCurrentUserId() {
  if (typeof window === 'undefined') {
    return null
  }

  return window.localStorage.getItem(CURRENT_USER_KEY)
}

function writeUsers(users) {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users))
  } catch (error) {
    console.error('Failed to cache users in local storage.', error)
  }
}

function writeCurrentUserId(userId) {
  try {
    if (userId) {
      window.localStorage.setItem(CURRENT_USER_KEY, userId)
      return
    }

    window.localStorage.removeItem(CURRENT_USER_KEY)
  } catch (error) {
    console.error('Failed to cache current user id in local storage.', error)
  }
}

function findPhotographerUser(users, payload) {
  return users.find((user) =>
    user.role === 'photographer' &&
    (
      user.id === payload.photographerId ||
      user.id === payload.photographerUserId ||
      user.linkedCreatorId === payload.photographerId ||
      user.name === payload.photographerName
    ),
  ) || null
}

function findClientUser(users, payload) {
  return users.find((user) =>
    user.role === 'client' &&
    (user.id === payload.clientUserId || user.name === payload.clientName),
  ) || null
}

function generateBookingId() {
  return `PM-BOOK-${Date.now().toString().slice(-6)}`
}

function parseMoneyValue(value) {
  if (value === null || value === undefined || value === '') {
    return 0
  }

  const normalized = Number(String(value).replace(/[^0-9.]/g, ''))
  return Number.isFinite(normalized) ? normalized : 0
}

function parseBudgetRangeLabel(budgetLabel) {
  const label = typeof budgetLabel === 'string' ? budgetLabel.trim() : ''

  if (!label || label === 'Not sure yet') {
    return { min: 0, max: 0 }
  }

  if (label === 'Below $100') {
    return { min: 0, max: 100 }
  }

  if (label === 'Above $1000') {
    return { min: 1000, max: 1500 }
  }

  const numericValues = label.match(/\d+/g)?.map(Number) || []

  if (numericValues.length >= 2) {
    return { min: numericValues[0], max: numericValues[1] }
  }

  if (numericValues.length === 1) {
    return { min: numericValues[0], max: numericValues[0] }
  }

  return { min: 0, max: 0 }
}

function addDurationToTime(startTime, durationLabel) {
  if (!startTime) {
    return ''
  }

  const [hoursText, minutesText = '0'] = startTime.split(':')
  const startHours = Number(hoursText)
  const startMinutes = Number(minutesText)

  if (!Number.isFinite(startHours) || !Number.isFinite(startMinutes)) {
    return ''
  }

  const durationHours = Number.parseInt(String(durationLabel || '').match(/\d+/)?.[0] || '0', 10)

  if (!durationHours) {
    return ''
  }

  const totalMinutes = startHours * 60 + startMinutes + durationHours * 60
  const endHours = String(Math.floor((totalMinutes % (24 * 60)) / 60)).padStart(2, '0')
  const endMinutes = String(totalMinutes % 60).padStart(2, '0')

  return `${endHours}:${endMinutes}`
}

function buildPhotographyJobRequest(clientUser, requestAnswers = {}) {
  const createdAt = new Date().toISOString()
  const { min: budgetMin, max: budgetMax } = parseBudgetRangeLabel(requestAnswers.budget)
  const photographyType = requestAnswers.photographyType || 'Photography'
  const locationName = requestAnswers.locationText || requestAnswers.locationQuery || 'Location to be confirmed'
  const deliverables = Array.isArray(requestAnswers.deliverables) ? requestAnswers.deliverables.filter(Boolean) : []
  const service = deliverables.includes('Short video') ? 'Photo + Video' : 'Photography'
  const summaryParts = [
    requestAnswers.photographyType ? `${requestAnswers.photographyType} shoot request` : 'Photography shoot request',
    requestAnswers.locationText ? `at ${requestAnswers.locationText}` : '',
  ].filter(Boolean)

  return {
    id: `job-${Date.now()}`,
    title: `${photographyType} Request`,
    photographyType,
    locationName,
    latitude: requestAnswers.locationCoords?.lat || 1.3521,
    longitude: requestAnswers.locationCoords?.lng || 103.8198,
    budgetMin,
    budgetMax,
    shootDate: requestAnswers.shootDate || '',
    startTime: requestAnswers.startTime || '',
    endTime: addDurationToTime(requestAnswers.startTime, requestAnswers.duration),
    duration: requestAnswers.duration || 'To be discussed',
    peopleCount: 1,
    indoorOutdoor: '',
    style: requestAnswers.style || '',
    deliverables: deliverables.length ? deliverables.join(', ') : 'To be discussed',
    description: requestAnswers.remarks?.trim() || 'Client posted this request through Smart Match.',
    summary: summaryParts.join(' ') || 'Client posted this request through Smart Match.',
    status: 'New',
    service,
    availability: requestAnswers.isFlexible ? 'Flexible timing' : 'Based on requested schedule',
    deliveryTime: 'To be discussed',
    studioAvailable: false,
    droneAvailable: false,
    videographyAvailable: deliverables.includes('Short video'),
    verifiedOnly: false,
    instantEnquiry: true,
    clientName: clientUser?.name || 'Client',
    clientImageUrl: clientUser?.profileImageUrl || '',
    clientUserId: clientUser?.id || '',
    source: 'smart-match',
    createdAt,
    answers: requestAnswers,
  }
}

function buildDefaultPhotographerProfile({ name, email, phone }) {
  return {
    profilePhoto: '',
    coverPhoto: '',
    name,
    tagline: '',
    location: '',
    languages: '',
    bio: '',
    photographyStyle: '',
    yearsExperience: '',
    completedShoots: '',
    specialties: [],
    startingPrice: '',
    minPrice: '',
    maxPrice: '',
    travelAvailable: false,
    overseasAvailable: false,
    minimumBookingNotice: '',
    email,
    phone,
    instagram: '',
    website: '',
    tiktok: '',
    youtube: '',
    behance: '',
    updatedAt: '',
  }
}

function buildBaseAppUser({
  id,
  name,
  email,
  role,
  phone,
  createdAt,
}) {
  const normalizedRole = role === 'photographer' ? 'photographer' : 'client'
  const normalizedName = typeof name === 'string' && name.trim() ? name.trim() : normalizedRole === 'photographer' ? 'Photographer' : 'Client'
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  const normalizedPhone = typeof phone === 'string' ? phone.trim() : ''

  return {
    id,
    name: normalizedName,
    email: normalizedEmail,
    role: normalizedRole,
    phone: normalizedPhone,
    linkedCreatorId: null,
    shortlistedCreatorIds: [],
    smartMatchRequests: [],
    quoteRequests: [],
    postedJobRequests: [],
    conversations: [],
    bookings: [],
    receivedReviews: [],
    portfolioCollections: [],
    photographerPackages: [],
    blockedDates: [],
    photographerProfile: normalizedRole === 'photographer'
      ? buildDefaultPhotographerProfile({
          name: normalizedName,
          email: normalizedEmail,
          phone: normalizedPhone,
        })
      : null,
    createdAt: createdAt || new Date().toISOString(),
  }
}

function buildRecoveredAppUserFromAuth(authUser, remotePublicProfile, roleOverride = '') {
  const metadata = authUser?.user_metadata || {}
  const inferredRole =
    metadata.role ||
    (roleOverride === 'photographer' || roleOverride === 'client'
      ? roleOverride
      : remotePublicProfile
        ? 'photographer'
        : 'client')
  const baseUser = buildBaseAppUser({
    id: authUser?.id,
    name: metadata.name || authUser?.email?.split('@')[0] || remotePublicProfile?.name || '',
    email: authUser?.email || '',
    role: inferredRole,
    phone: metadata.phone || remotePublicProfile?.phone || '',
    createdAt: authUser?.created_at,
  })

  if (inferredRole !== 'photographer' || !remotePublicProfile) {
    return baseUser
  }

  return mergePhotographerProfileIntoUser(baseUser, remotePublicProfile)
}

function repairExistingUserIdentity(existingUser, authUser, remotePublicProfile = null) {
  if (!existingUser || !authUser?.id) {
    return existingUser
  }

  const metadata = authUser.user_metadata || {}
  const normalizedEmail = (authUser.email || existingUser.email || '').trim().toLowerCase()
  const nextUser = {
    ...existingUser,
    id: authUser.id,
    email: normalizedEmail,
    name: metadata.name || existingUser.name || authUser.email?.split('@')[0] || '',
    phone: metadata.phone || existingUser.phone || '',
    createdAt: existingUser.createdAt || authUser.created_at || new Date().toISOString(),
  }

  if (existingUser.role !== 'photographer') {
    return nextUser
  }

  return mergePhotographerProfileIntoUser(nextUser, remotePublicProfile)
}

function getFriendlyAuthErrorMessage(error, fallbackMessage) {
  const message = String(error?.message || '').trim()
  const normalizedMessage = message.toLowerCase()

  if (normalizedMessage.includes('email not confirmed')) {
    return 'Please confirm your email before logging in. Check your inbox and spam folder for the Supabase confirmation email.'
  }

  if (normalizedMessage.includes('user already registered')) {
    return 'This email is already registered. If you just signed up, confirm your email first and then try logging in.'
  }

  if (normalizedMessage.includes('invalid login credentials')) {
    return 'Invalid email or password.'
  }

  return message || fallbackMessage
}

function getChangedUsers(previousUsers, nextUsers) {
  return nextUsers.filter((nextUser) => {
    const previousUser = previousUsers.find((user) => user.id === nextUser.id)

    if (!previousUser) {
      return true
    }

    return JSON.stringify(previousUser) !== JSON.stringify(nextUser)
  })
}

function getPhotographerStartingPrice(user) {
  const profile = user?.photographerProfile || {}
  const explicitPrice = Number(profile.startingPrice || profile.minPrice || 0)

  if (Number.isFinite(explicitPrice) && explicitPrice > 0) {
    return explicitPrice
  }

  const packagePrices = (user?.photographerPackages || [])
    .map((item) => Number(item?.packagePrice || item?.fixedPrice || item?.minPrice || 0))
    .filter((value) => Number.isFinite(value) && value > 0)

  if (packagePrices.length) {
    return Math.min(...packagePrices)
  }

  return 0
}

function normalizeReviewRating(value) {
  const numericValue = Math.round(Number(value))

  if (!Number.isFinite(numericValue)) {
    return 0
  }

  return Math.min(5, Math.max(1, numericValue))
}

function shouldRepublishPhotographerPublicProfile(user, remoteProfile) {
  if (!user || user.role !== 'photographer') {
    return false
  }

  if (!remoteProfile) {
    return true
  }

  const localScore = getPhotographerProfileCompletenessScore(user)
  const remoteScore = getPhotographerProfileCompletenessScore(remoteProfile)
  const localStartingPrice = getPhotographerStartingPrice(user)
  const remoteStartingPrice = Number(
    remoteProfile.photographerProfile?.startingPrice ||
    remoteProfile.photographerProfile?.minPrice ||
    0,
  )
  const localPortfolioCollections = Array.isArray(user.portfolioCollections)
    ? user.portfolioCollections
    : Array.isArray(user.photographerProfile?.portfolioCollections)
      ? user.photographerProfile.portfolioCollections
      : []
  const remotePortfolioCollections = Array.isArray(remoteProfile.photographerProfile?.portfolioCollections)
    ? remoteProfile.photographerProfile.portfolioCollections
    : []
  const localProfilePhoto = user.profileImageUrl || user.photographerProfile?.profilePhoto || ''
  const remoteProfilePhoto = remoteProfile.profileImageUrl || remoteProfile.photographerProfile?.profilePhoto || ''
  const localCoverPhoto = user.photographerProfile?.coverPhoto || ''
  const remoteCoverPhoto = remoteProfile.photographerProfile?.coverPhoto || ''
  const localTagline = user.photographerProfile?.tagline || ''
  const remoteTagline = remoteProfile.photographerProfile?.tagline || ''

  return (
    localScore > remoteScore ||
    (localStartingPrice > 0 && !(remoteStartingPrice > 0)) ||
    (localPortfolioCollections.length > 0 && remotePortfolioCollections.length === 0) ||
    (localProfilePhoto && !remoteProfilePhoto) ||
    (localCoverPhoto && !remoteCoverPhoto) ||
    (localTagline && !remoteTagline)
  )
}

function normalizeConversationStage(stage) {
  if (REQUEST_STAGES.includes(stage)) {
    return stage
  }

  if (stage === 'Planning') {
    return 'Quoting'
  }

  if (stage === 'Agreement') {
    return 'Shoot Prep'
  }

  if (stage === 'Finalised') {
    return 'Finished'
  }

  return 'Quoting'
}

function buildBookingTitle(booking) {
  return `${booking.shootType || 'Shoot'} with ${booking.clientName || 'Client'}`
}

function normalizeDeliverablesForBooking(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean)
  }

  if (typeof value === 'string' && value.trim()) {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  }

  return []
}

function buildBookingFromConversation(conversation, overrides = {}) {
  const details = conversation.details || {}
  const finalPrice =
    overrides.finalPrice !== undefined && overrides.finalPrice !== null && overrides.finalPrice !== ''
      ? parseMoneyValue(overrides.finalPrice)
      : parseMoneyValue(details.agreedPrice || details.quoteAmount || details.budget)
  const depositAmount =
    overrides.depositAmount !== undefined && overrides.depositAmount !== null && overrides.depositAmount !== ''
      ? parseMoneyValue(overrides.depositAmount)
      : parseMoneyValue(details.depositAmount)
  const numberOfPhotographers = overrides.numberOfPhotographers || details.numberOfPhotographers || '1'
  const deliverablesValue = Array.isArray(details.deliverables)
    ? details.deliverables
    : typeof details.deliverables === 'string' && details.deliverables.trim()
      ? details.deliverables.split(',').map((item) => item.trim()).filter(Boolean)
      : []
  const preparationNotes = overrides.preparationNotes || details.preparationNotes || null

  const booking = {
    id: generateBookingId(),
    quoteId: overrides.quoteId || details.quoteId || `quote-${conversation.id}`,
    conversationId: conversation.id,
    photographerId: conversation.photographerId || details.photographerId || null,
    photographerUserId: conversation.photographerUserId || null,
    clientId: conversation.clientUserId || null,
    photographerName: conversation.photographerName || details.photographerName || 'Photographer',
    photographerEmail: overrides.photographerEmail || details.photographerEmail || '',
    photographerPhone: overrides.photographerPhone || details.photographerPhone || '',
    photographerBusinessName: overrides.photographerBusinessName || conversation.photographerName || details.photographerName || 'Photographer',
    clientName: conversation.clientName || details.clientName || 'Client',
    clientEmail: overrides.clientEmail || details.clientEmail || '',
    clientPhone: overrides.clientPhone || details.clientPhone || '',
    clientImageUrl: conversation.clientImageUrl || '',
    photographerImageUrl: conversation.photographerImageUrl || '',
    shootType: overrides.shootType || details.shootType || 'Photography shoot',
    packageId: overrides.packageId || details.packageId || '',
    packageName: overrides.packageName || details.packageName || 'Custom quote',
    shootDate: overrides.shootDate || details.date || '',
    startTime: overrides.startTime || details.time || '',
    endTime: overrides.endTime || details.endTime || addDurationToTime(overrides.startTime || details.time || '', overrides.duration || details.estimatedDuration || ''),
    duration: overrides.duration || details.estimatedDuration || '',
    location: overrides.location || details.location || '',
    numberOfPhotographers,
    finalPrice,
    depositRequired: Boolean(overrides.depositRequired ?? details.depositRequired ?? depositAmount > 0),
    depositAmount,
    remainingBalance: Math.max(finalPrice - depositAmount, 0),
    deliverables: overrides.deliverables || deliverablesValue,
    preparationNotes,
    deliveryTimeframe: overrides.deliveryTimeframe || details.deliveryTimeframe || '',
    clientNotes: overrides.clientNotes || details.extraRemarks || '',
    photographerNotes: overrides.photographerNotes || details.photographerNotes || '',
    cancellationNote: overrides.cancellationNote || 'Please cancel at least 48 hours before the shoot.',
    reschedulingNote: overrides.reschedulingNote || 'Rescheduling is subject to photographer availability.',
    deliveryNote: overrides.deliveryNote || `Final edited photos will be delivered within the agreed timeframe${details.deliveryTimeframe ? ` of ${details.deliveryTimeframe}` : ''}.`,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    completedAt: '',
    cancelledAt: '',
  }

  return {
    ...booking,
    title: buildBookingTitle(booking),
  }
}

function buildBookingEndDateTime(booking) {
  const shootDate = typeof booking?.shootDate === 'string' ? booking.shootDate.trim() : ''
  const endTime = typeof booking?.endTime === 'string' ? booking.endTime.trim() : ''
  const startTime = typeof booking?.startTime === 'string' ? booking.startTime.trim() : ''
  const duration = typeof booking?.duration === 'string' ? booking.duration.trim() : ''
  const resolvedEndTime = endTime || addDurationToTime(startTime, duration)

  if (!shootDate || !resolvedEndTime) {
    return null
  }

  const endDateTime = new Date(`${shootDate}T${resolvedEndTime}:00`)

  if (Number.isNaN(endDateTime.getTime())) {
    return null
  }

  return endDateTime
}

function finalizeDueConfirmedBookings(sourceUsers, now = new Date()) {
  let hasChanges = false
  const updatedAt = now.toISOString()

  const nextUsers = sourceUsers.map((user) => {
    let userChanged = false

    const nextBookings = (user.bookings || []).map((booking) => {
      if (booking.status !== 'confirmed') {
        return booking
      }

      const bookingEndDateTime = buildBookingEndDateTime(booking)

      if (!bookingEndDateTime || bookingEndDateTime > now) {
        return booking
      }

      userChanged = true
      hasChanges = true

      return {
        ...booking,
        status: 'completed',
        updatedAt,
        completedAt: booking.completedAt || updatedAt,
      }
    })

    if (!userChanged) {
      return user
    }

    return {
      ...user,
      bookings: nextBookings,
      conversations: (user.conversations || []).map((conversation) => {
        const matchingBooking = nextBookings.find((booking) => booking.conversationId === conversation.id)

        if (!matchingBooking || matchingBooking.status !== 'completed') {
          return conversation
        }

        return {
          ...conversation,
          stage: 'Finished',
          updatedAt,
          bookingStatus: 'completed',
        }
      }),
      quoteRequests: (user.quoteRequests || []).map((request) => {
        const matchingBooking = nextBookings.find((booking) => booking.conversationId === request.conversationId)

        if (!matchingBooking || matchingBooking.status !== 'completed') {
          return request
        }

        return {
          ...request,
          stage: 'Finished',
          updatedAt,
        }
      }),
    }
  })

  return hasChanges ? nextUsers : sourceUsers
}

function reconcileSharedConversations(sourceUsers) {
  const canonicalConversationMap = new Map()

  sourceUsers.forEach((user) => {
    ;(user.conversations || []).forEach((conversation) => {
      if (!conversation?.id) {
        return
      }

      const existingConversation = canonicalConversationMap.get(conversation.id)

      if (!existingConversation) {
        canonicalConversationMap.set(conversation.id, conversation)
        return
      }

      const existingUpdatedAt = new Date(existingConversation.updatedAt || existingConversation.latestAt || 0).getTime()
      const nextUpdatedAt = new Date(conversation.updatedAt || conversation.latestAt || 0).getTime()

      if (
        nextUpdatedAt > existingUpdatedAt ||
        (conversation.messages?.length || 0) > (existingConversation.messages?.length || 0)
      ) {
        canonicalConversationMap.set(conversation.id, conversation)
      }
    })
  })

  let hasChanges = false

  const nextUsers = sourceUsers.map((user) => {
    const existingConversationIds = new Set((user.conversations || []).map((conversation) => conversation.id))
    const missingSharedConversations = []

    canonicalConversationMap.forEach((conversation) => {
      const belongsToUser =
        user.id === conversation.photographerUserId ||
        user.id === conversation.clientUserId

      if (!belongsToUser || existingConversationIds.has(conversation.id)) {
        return
      }

      missingSharedConversations.push({
        ...conversation,
        unread: true,
      })
    })

    if (!missingSharedConversations.length) {
      return user
    }

    hasChanges = true

    return {
      ...user,
      conversations: [...missingSharedConversations, ...(user.conversations || [])],
    }
  })

  return hasChanges ? nextUsers : sourceUsers
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState([])
  const [currentUserId, setCurrentUserId] = useState(null)
  const [authPrompt, setAuthPrompt] = useState(null)
  const [messageComposer, setMessageComposer] = useState(null)
  const [jobRequests, setJobRequests] = useState([])
  const [publicPhotographerProfiles, setPublicPhotographerProfiles] = useState([])
  const [isPublicPhotographerProfilesLoaded, setIsPublicPhotographerProfilesLoaded] = useState(false)
  const [isJobRequestsLoaded, setIsJobRequestsLoaded] = useState(false)
  const hydratedPhotographerIdsRef = useRef(new Set())
  const hasLocalMutationsRef = useRef(false)
  const latestUsersRef = useRef([])

  useEffect(() => {
    latestUsersRef.current = users
  }, [users])

  useEffect(() => {
    const initialUsers = readUsers()
    const initialCurrentUserId = readCurrentUserId()

    setUsers(initialUsers)
    writeUsers(initialUsers)
    setCurrentUserId(initialCurrentUserId)

    let isCancelled = false

    async function hydrateUsersFromBackend() {
      const sessionResponse = supabase ? await supabase.auth.getSession() : { data: { session: null } }
      const sessionUser = sessionResponse?.data?.session?.user || null
      const sessionUserId = sessionResponse?.data?.session?.user?.id || null
      let remoteJobRequests = await fetchJobRequests().catch(() => [])
      let remotePublicProfiles = await fetchPhotographerPublicProfiles().catch(() => [])

      if (!isCancelled) {
        setJobRequests(remoteJobRequests)
        setPublicPhotographerProfiles(remotePublicProfiles)
        setIsJobRequestsLoaded(true)
        setIsPublicPhotographerProfilesLoaded(true)
      }

      if (!sessionUserId) {
        setCurrentUserId(null)
        writeCurrentUserId(null)
        return
      }

      try {
        const fetchedRemoteUsers = await fetchAppUsers()
        const remoteUsers = sanitizeLoadedUsers(fetchedRemoteUsers)
        if (isCancelled || hasLocalMutationsRef.current) {
          return
        }

        const legacyJobRequestsToRepair = remoteUsers.flatMap((user) =>
          user.role === 'client' && Array.isArray(user.postedJobRequests)
            ? user.postedJobRequests.filter(
                (job) => job?.id && !remoteJobRequests.some((savedJob) => savedJob.id === job.id),
              )
            : [],
        )

        if (legacyJobRequestsToRepair.length) {
          remoteJobRequests = await upsertJobRequests(legacyJobRequestsToRepair).catch(() => remoteJobRequests)
        }

        const remoteUsersWithoutLegacyPostedJobs = remoteUsers.map((user) => {
          if (user.role !== 'client' || !Array.isArray(user.postedJobRequests) || !user.postedJobRequests.length) {
            return user
          }

          return {
            ...user,
            postedJobRequests: [],
          }
        })

        const publicProfileMap = new Map(
          remotePublicProfiles.map((profile) => [profile.userId || profile.email || profile.name, profile]),
        )
        let mergedRemoteUsers = remoteUsersWithoutLegacyPostedJobs.map((user) => {
          if (user.role !== 'photographer') {
            return user
          }

          return mergePhotographerProfileIntoUser(user, publicProfileMap.get(user.id))
        })
        mergedRemoteUsers = finalizeDueConfirmedBookings(mergedRemoteUsers)
        mergedRemoteUsers = reconcileSharedConversations(mergedRemoteUsers)

        const repairedPrivateUsers = getChangedUsers(remoteUsers, mergedRemoteUsers)

        if (repairedPrivateUsers.length) {
          await upsertAppUsers(repairedPrivateUsers).catch((error) => {
            console.error('Failed to repair photographer app user profiles.', error)
          })
        }

        const photographersNeedingRepair = mergedRemoteUsers.filter((user) => {
          if (user.role !== 'photographer') {
            return false
          }

          const hasPortfolioCollections = Array.isArray(user.portfolioCollections)
            ? user.portfolioCollections.length > 0
            : Array.isArray(user.photographerProfile?.portfolioCollections)
              ? user.photographerProfile.portfolioCollections.length > 0
              : false

          return hasPortfolioCollections || shouldRepublishPhotographerPublicProfile(user, publicProfileMap.get(user.id))
        })

        if (photographersNeedingRepair.length) {
          await Promise.all(
            photographersNeedingRepair.map((user) => savePhotographerPublicProfileSnapshot(user)),
          ).catch((error) => {
            console.error('Failed to repair photographer public profile pricing.', error)
          })
          remotePublicProfiles = await fetchPhotographerPublicProfiles().catch(() => remotePublicProfiles)
        }

        const matchingUserById = mergedRemoteUsers.find((user) => user.id === sessionUserId)
        const matchingUserByEmail = !matchingUserById && sessionUser?.email
          ? mergedRemoteUsers.find((user) => user.email?.toLowerCase() === sessionUser.email.toLowerCase())
          : null

        if (!matchingUserById && matchingUserByEmail && sessionUser) {
          const repairedUserDraft = repairExistingUserIdentity(
            matchingUserByEmail,
            sessionUser,
            publicProfileMap.get(sessionUser.id) || publicProfileMap.get(sessionUser.email) || null,
          )
          const repairedUser = await repairAppUserIdentity({
            userId: repairedUserDraft.id,
            email: repairedUserDraft.email,
            name: repairedUserDraft.name,
            phone: repairedUserDraft.phone,
          }).catch(() => repairedUserDraft)

          mergedRemoteUsers = sanitizeLoadedUsers([
            ...mergedRemoteUsers.filter((user) => user.id !== matchingUserByEmail.id),
            repairedUser,
          ])

          await upsertAppUsers([repairedUser]).catch((error) => {
            console.error('Failed to sync repaired app user identity from session email match.', error)
          })
        }

        setCurrentUserId(sessionUserId)
        writeCurrentUserId(sessionUserId)

        if (mergedRemoteUsers.length > 0) {
          setUsers(mergedRemoteUsers)
          writeUsers(mergedRemoteUsers)

          if ((sessionUserId || initialCurrentUserId) && !mergedRemoteUsers.some((user) => user.id === (sessionUserId || initialCurrentUserId))) {
            setCurrentUserId(null)
            writeCurrentUserId(null)
          }

          return
        }

        if (sessionUser) {
          const remoteCurrentPublicProfile = await fetchPhotographerPublicProfile({
            userId: sessionUser.id,
            email: sessionUser.email,
          }).catch(() => null)
          const recoveredUser = buildRecoveredAppUserFromAuth(sessionUser, remoteCurrentPublicProfile)
          const savedRecoveredUsers = await upsertAppUsers([recoveredUser]).catch(() => [recoveredUser])
          const normalizedRecoveredUsers = sanitizeLoadedUsers(savedRecoveredUsers)

          setUsers(normalizedRecoveredUsers)
          writeUsers(normalizedRecoveredUsers)

          if (recoveredUser.role === 'photographer') {
            void savePhotographerPublicProfileSnapshot(recoveredUser).catch((error) => {
              console.error('Failed to rebuild photographer public profile snapshot during session recovery.', error)
            })
          }

          return
        }

        if (initialUsers.length > 0) {
          await upsertAppUsers(initialUsers)
        }
      } catch (error) {
        if (!isCancelled) {
          setJobRequests(remoteJobRequests)
          setPublicPhotographerProfiles(remotePublicProfiles)
          setIsJobRequestsLoaded(true)
          setIsPublicPhotographerProfilesLoaded(true)
          setCurrentUserId(sessionUserId)
          writeCurrentUserId(sessionUserId)
        }
        console.error('Failed to hydrate app users from Supabase.', error)
      }
    }

    void hydrateUsersFromBackend()

    const authSubscription = supabase?.auth.onAuthStateChange((_event, session) => {
      const nextUserId = session?.user?.id || null
      setCurrentUserId(nextUserId)
      writeCurrentUserId(nextUserId)
    })

    return () => {
      isCancelled = true
      authSubscription?.data?.subscription?.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const sourceUsers = latestUsersRef.current
      const nextUsers = finalizeDueConfirmedBookings(sourceUsers)

      if (nextUsers === sourceUsers) {
        return
      }

      persistUsers(nextUsers, getChangedUsers(sourceUsers, nextUsers))
    }, 60 * 1000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [])

  useEffect(() => {
    function handleStorageSync(event) {
      if (event.key !== USERS_KEY && event.key !== CURRENT_USER_KEY) {
        return
      }

      if (event.key === USERS_KEY) {
        setUsers(readUsers())
      }

      if (event.key === CURRENT_USER_KEY) {
        setCurrentUserId(readCurrentUserId())
      }
    }

    window.addEventListener('storage', handleStorageSync)

    return () => {
      window.removeEventListener('storage', handleStorageSync)
    }
  }, [])

  const currentUser = useMemo(
    () => users.find((user) => user.id === currentUserId) || null,
    [currentUserId, users],
  )

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'photographer' || !currentUser.id) {
      return
    }

    if (hydratedPhotographerIdsRef.current.has(currentUser.id)) {
      return
    }

    hydratedPhotographerIdsRef.current.add(currentUser.id)
    let isCancelled = false

    async function hydratePhotographerProfile() {
      try {
        const remoteProfile = await fetchPhotographerPublicProfile({
          userId: currentUser.id,
          email: currentUser.email,
        })

        if (!remoteProfile || isCancelled) {
          return
        }

        const mergedUser = mergePhotographerProfileIntoUser(currentUser, remoteProfile)
        const shouldRepublish = shouldRepublishPhotographerPublicProfile(currentUser, remoteProfile)

        setUsers((previousUsers) => {
          const nextUsers = previousUsers.map((user) =>
            user.id === currentUser.id ? mergedUser : user,
          )

          writeUsers(nextUsers)
          return nextUsers
        })

        if (mergedUser && JSON.stringify(mergedUser) !== JSON.stringify(currentUser)) {
          void upsertAppUsers([mergedUser]).catch((error) => {
            console.error('Failed to sync hydrated photographer profile back to app users.', error)
          })
        }

        if (shouldRepublish) {
          void savePhotographerPublicProfileSnapshot(mergedUser).catch((error) => {
            console.error('Failed to sync repaired photographer profile back to public profiles.', error)
          })
        }
      } catch (error) {
        hydratedPhotographerIdsRef.current.delete(currentUser.id)
        console.error('Failed to hydrate photographer public profile from Supabase.', error)
      }
    }

    void hydratePhotographerProfile()

    return () => {
      isCancelled = true
    }
  }, [currentUser])

  function persistUsers(nextUsers, usersToSync = nextUsers) {
    const sanitizedUsers = sanitizeLoadedUsers(nextUsers)
    const sanitizedUsersToSync = sanitizeLoadedUsers(usersToSync)

    hasLocalMutationsRef.current = true
    setUsers(sanitizedUsers)
    writeUsers(sanitizedUsers)

    void upsertAppUsers(sanitizedUsersToSync).catch((error) => {
      console.error('Failed to sync app users to Supabase.', error)
    })
  }

  async function savePhotographerPublicProfileSnapshot(user) {
    if (!user || user.role !== 'photographer') {
      return null
    }

    const derivedStartingPrice = getPhotographerStartingPrice(user)
    const snapshotUser = {
      ...user,
      photographerProfile: {
        ...(user.photographerProfile || {}),
        startingPrice: pickMeaningfulValue(
          user.photographerProfile?.startingPrice,
          derivedStartingPrice > 0 ? String(derivedStartingPrice) : '',
          '',
        ),
      },
    }
    const record = buildPhotographerPublicProfileRecord(snapshotUser)

    if (!record) {
      return null
    }

    const savedProfile = await upsertPhotographerPublicProfile(record)

    setPublicPhotographerProfiles((currentProfiles) => {
      const nextProfiles = currentProfiles.filter((profile) => profile.userId !== savedProfile.userId)
      return [savedProfile, ...nextProfiles]
    })

    return savedProfile
  }

  async function signup({ name, email, password, role, phone }) {
    const sourceUsers = sanitizeLoadedUsers((await fetchAppUsers().catch(() => users)) || users)
    const normalizedEmail = email.trim().toLowerCase()

    if (sourceUsers.some((user) => user.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email already exists.')
    }

    const normalizedPhone = phone.trim()

    if (!normalizedPhone) {
      throw new Error('Phone number is required.')
    }

    if (!supabase) {
      throw new Error('Supabase Auth is not configured.')
    }

    const authResponse = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          name: name.trim(),
          role,
          phone: normalizedPhone,
        },
      },
    })

    if (authResponse.error) {
      throw new Error(getFriendlyAuthErrorMessage(authResponse.error, 'Unable to create your account right now.'))
    }

    const authUserId = authResponse.data.user?.id

    if (!authUserId) {
      throw new Error('We could not create your account right now.')
    }

    if (!authResponse.data.session) {
      return {
        ...buildBaseAppUser({
          id: authUserId,
          name: name.trim(),
          email: normalizedEmail,
          role,
          phone: normalizedPhone,
        }),
        requiresEmailConfirmation: true,
      }
    }

    const newUser = {
      ...buildBaseAppUser({
        id: authUserId,
        name: name.trim(),
        email: normalizedEmail,
        role,
        phone: normalizedPhone,
      }),
      password,
    }

    const nextUsers = [...sourceUsers, newUser]
    persistUsers(nextUsers, [newUser])
    setCurrentUserId(authUserId)
    writeCurrentUserId(authUserId)

    if (newUser.role === 'photographer') {
      void savePhotographerPublicProfileSnapshot(newUser).catch((error) => {
        console.error('Failed to create photographer public profile snapshot during signup.', error)
      })
    }

    return newUser
  }

  async function login({ email, password, role: requestedRole = '' }) {
    if (!supabase) {
      throw new Error('Supabase Auth is not configured.')
    }

    const normalizedEmail = email.trim().toLowerCase()
    let authResponse = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    })
    let authUser = authResponse.data.user

    if ((authResponse.error || !authUser) && authResponse.error?.message?.toLowerCase().includes('invalid login credentials')) {
      const legacyUser = await findLegacyLoginUser(normalizedEmail, password).catch(() => null)

      if (legacyUser) {
        const signupResponse = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: {
              name: legacyUser.name || normalizedEmail.split('@')[0],
              role: legacyUser.role || requestedRole || 'client',
              phone: legacyUser.phone || '',
            },
          },
        })

        if (signupResponse.error) {
          throw new Error(
            getFriendlyAuthErrorMessage(
              signupResponse.error,
              'We found your account, but could not finish moving it into Supabase Auth.',
            ),
          )
        }

        authUser = signupResponse.data.user

        if (!authUser || !signupResponse.data.session) {
          throw new Error(
            'We found your account, but Supabase did not create a live session yet. If email confirmation is enabled, please confirm your email first and then log in again.',
          )
        }

        authResponse = signupResponse
      }
    }

    if (authResponse.error || !authUser) {
      throw new Error(getFriendlyAuthErrorMessage(authResponse.error, 'Invalid email or password.'))
    }

    const sourceUsers = sanitizeLoadedUsers((await fetchAppUsers().catch(() => users)) || users)
    const remotePublicProfile = await fetchPhotographerPublicProfile({
      userId: authUser.id,
      email: authUser.email || normalizedEmail,
    }).catch(() => null)
    let user = sourceUsers.find((item) => item.id === authUser.id)
    const legacyUserByEmail = !user
      ? sourceUsers.find((item) => item.email?.toLowerCase() === normalizedEmail)
      : null
    let nextUsers = sourceUsers

    if (legacyUserByEmail) {
      const repairedUserDraft = repairExistingUserIdentity(legacyUserByEmail, authUser, remotePublicProfile)
      const repairedUser = await repairAppUserIdentity({
        userId: repairedUserDraft.id,
        email: repairedUserDraft.email,
        name: repairedUserDraft.name,
        phone: repairedUserDraft.phone,
      }).catch(() => repairedUserDraft)
      const savedRepairedUsers = await upsertAppUsers([repairedUser]).catch(() => [repairedUser])
      user = sanitizeLoadedUsers(savedRepairedUsers)[0] || repairedUser
      nextUsers = sanitizeLoadedUsers([
        ...sourceUsers.filter((item) => item.id !== legacyUserByEmail.id),
        user,
      ])

      if (user.role === 'photographer') {
        void savePhotographerPublicProfileSnapshot(user).catch((error) => {
          console.error('Failed to rebuild photographer public profile snapshot during login repair.', error)
        })
      }
    } else if (!user) {
      const recoveredUser = buildRecoveredAppUserFromAuth(authUser, remotePublicProfile, requestedRole)

      const savedRecoveredUsers = await upsertAppUsers([recoveredUser]).catch(() => [recoveredUser])
      user = sanitizeLoadedUsers(savedRecoveredUsers)[0] || recoveredUser
      nextUsers = sanitizeLoadedUsers([...sourceUsers, user])

      if (user.role === 'photographer') {
        void savePhotographerPublicProfileSnapshot(user).catch((error) => {
          console.error('Failed to rebuild photographer public profile snapshot during login recovery.', error)
        })
      }
    } else if (user.role === 'photographer' && remotePublicProfile) {
      const mergedUser = mergePhotographerProfileIntoUser(user, remotePublicProfile)

      if (JSON.stringify(mergedUser) !== JSON.stringify(user)) {
        user = mergedUser
        nextUsers = sanitizeLoadedUsers(
          sourceUsers.map((item) => (item.id === mergedUser.id ? mergedUser : item)),
        )
        void upsertAppUsers([mergedUser]).catch((error) => {
          console.error('Failed to repair photographer login profile from public snapshot.', error)
        })
      }
      void savePhotographerPublicProfileSnapshot(user).catch((error) => {
        console.error('Failed to republish photographer public profile snapshot during login.', error)
      })
    } else if (user?.role === 'photographer') {
      void savePhotographerPublicProfileSnapshot(user).catch((error) => {
        console.error('Failed to publish photographer public profile snapshot during login.', error)
      })
    }

    setUsers(nextUsers)
    writeUsers(nextUsers)
    setCurrentUserId(authUser.id)
    writeCurrentUserId(authUser.id)
    return user
  }

  async function logout() {
    if (currentUserId) {
      hydratedPhotographerIdsRef.current.delete(currentUserId)
    }

    if (supabase) {
      const { error } = await supabase.auth.signOut({ scope: 'local' })

      if (error) {
        throw error
      }
    }

    setCurrentUserId(null)
    writeCurrentUserId(null)
  }

  function updateCurrentUser(updater, options = {}) {
    if (!currentUser) {
      return null
    }

    const { skipRemoteSync = false } = options

    let updatedUser = null
    const nextUsers = users.map((user) => {
      if (user.id !== currentUser.id) {
        return user
      }

      updatedUser = updater(user)
      return updatedUser
    })

    if (skipRemoteSync) {
      const sanitizedUsers = sanitizeLoadedUsers(nextUsers)
      hasLocalMutationsRef.current = true
      setUsers(sanitizedUsers)
      writeUsers(sanitizedUsers)
    } else {
      persistUsers(nextUsers, updatedUser ? [updatedUser] : [])
    }

    return updatedUser
  }

  function switchRole(nextRole) {
    return updateCurrentUser((user) => ({
      ...user,
      role: nextRole,
    }))
  }

  function toggleShortlist(creatorId) {
    return updateCurrentUser((user) => ({
      ...user,
      shortlistedCreatorIds: user.shortlistedCreatorIds.includes(creatorId)
        ? user.shortlistedCreatorIds.filter((id) => id !== creatorId)
        : [...user.shortlistedCreatorIds, creatorId],
    }))
  }

  function addSmartMatchRequest(request) {
    return updateCurrentUser((user) => ({
      ...user,
      smartMatchRequests: [
        {
          id: `smart-match-${Date.now()}`,
          createdAt: new Date().toISOString(),
          ...request,
        },
        ...user.smartMatchRequests,
      ],
    }))
  }


  function addQuoteRequest(request) {
    return updateCurrentUser((user) => ({
      ...user,
      quoteRequests: [
        {
          id: `quote-request-${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          stage: 'Quoting',
          ...request,
        },
        ...(user.quoteRequests || []),
      ],
    }))
  }

  async function addPostedJobRequest(requestAnswers) {
    if (!currentUser || currentUser.role !== 'client') {
      return null
    }

    const nextPostedJob = buildPhotographyJobRequest(currentUser, requestAnswers)
    const savedJob = await createJobRequest(nextPostedJob)
    setJobRequests((current) => [savedJob, ...current.filter((item) => item.id !== savedJob.id)])

    return {
      user: currentUser,
      job: savedJob,
    }
  }

  async function removePostedJobRequest(jobId) {
    if (!currentUser || currentUser.role !== 'client' || !jobId) {
      return
    }

    const targetJob = (jobRequests || []).find((job) => job.id === jobId)

    if (!targetJob || targetJob.clientUserId !== currentUser.id) {
      throw new Error('You can only delete your own listings.')
    }

    await deleteJobRequest(jobId)
    setJobRequests((current) => current.filter((job) => job.id !== jobId))

    const updatedUser = {
      ...currentUser,
      postedJobRequests: Array.isArray(currentUser.postedJobRequests)
        ? currentUser.postedJobRequests.filter((job) => job?.id !== jobId)
        : [],
    }

    const nextUsers = sanitizeLoadedUsers(
      users.map((user) => (user.id === currentUser.id ? updatedUser : user)),
    )

    hasLocalMutationsRef.current = true
    setUsers(nextUsers)
    writeUsers(nextUsers)

    await upsertAppUsers([updatedUser]).catch((error) => {
      console.error('Failed to persist deleted client listing removal.', error)
      throw new Error('We deleted the listing locally, but could not save that change. Please try again.')
    })
  }

  function updateProfile(details) {
    const updatedUser = updateCurrentUser((user) => {
      const nextProfileImageUrl =
        typeof details.profileImageUrl === 'string' ? details.profileImageUrl : user.profileImageUrl || ''

      return {
        ...user,
        ...details,
        phone: typeof details.phone === 'string' ? details.phone.trim() : user.phone || '',
        profileImageUrl: nextProfileImageUrl,
        photographerProfile: user.role === 'photographer'
          ? {
              ...(user.photographerProfile || {}),
              email: typeof details.email === 'string' ? details.email.trim() : user.photographerProfile?.email || user.email || '',
              profilePhoto: nextProfileImageUrl || user.photographerProfile?.profilePhoto || '',
            }
          : user.photographerProfile,
      }
    })

    if (updatedUser?.role === 'photographer') {
      void Promise.all([
        upsertAppUsers([updatedUser]),
        savePhotographerPublicProfileSnapshot(updatedUser),
      ]).catch((error) => {
        console.error('Failed to sync photographer profile snapshot after profile update.', error)
      })
    }

    return updatedUser
  }

  async function updatePortfolioCollections(portfolioCollections) {
    const updatedUser = updateCurrentUser((user) => ({
      ...user,
      portfolioCollections,
    }), { skipRemoteSync: true })

    if (updatedUser?.role === 'photographer') {
      await Promise.all([
        upsertAppUsers([updatedUser]),
        savePhotographerPublicProfileSnapshot(updatedUser),
      ])
    }

    return updatedUser
  }

  function updateBlockedDates(blockedDates) {
    return updateCurrentUser((user) => ({
      ...user,
      blockedDates,
    }))
  }

  function updatePhotographerPackages(photographerPackages) {
    return updateCurrentUser((user) => ({
      ...user,
      photographerPackages,
    }))
  }

  async function updatePhotographerProfileSettings(photographerProfile) {
    const updatedUser = updateCurrentUser((user) => {
      const nextProfileImageUrl =
        photographerProfile.profilePhoto || user.profileImageUrl || user.photographerProfile?.profilePhoto || ''
      const nextPhone =
        typeof photographerProfile.phone === 'string' ? photographerProfile.phone.trim() : user.phone || ''
      const nextName =
        typeof photographerProfile.name === 'string' && photographerProfile.name.trim()
          ? photographerProfile.name.trim()
          : user.name

      return {
        ...user,
        name: nextName,
        phone: nextPhone,
        profileImageUrl: nextProfileImageUrl,
        photographerProfile: {
          ...(user.photographerProfile || {}),
          ...photographerProfile,
          name: nextName,
          email: typeof photographerProfile.email === 'string'
            ? photographerProfile.email.trim()
            : user.photographerProfile?.email || user.email || '',
          phone: nextPhone,
          profilePhoto: nextProfileImageUrl,
          updatedAt: new Date().toISOString(),
        },
      }
    }, { skipRemoteSync: true })

    await Promise.all([
      upsertAppUsers([updatedUser]),
      savePhotographerPublicProfileSnapshot(updatedUser),
    ])
    return updatedUser
  }

  function openAuthPrompt(prompt) {
    setAuthPrompt({
      title: 'Create an account to use Smart Match',
      description:
        'Smart Match saves your request details, recommends your top 5 photographers, and lets you message or save creators.',
      redirectTo: '/book',
      ...prompt,
    })
  }

  function closeAuthPrompt() {
    setAuthPrompt(null)
  }

  function openMessageComposer(config) {
    setMessageComposer(config)
  }

  function closeMessageComposer() {
    setMessageComposer(null)
  }

  function buildConversationTargetDetails(payload, photographerUser, clientUser) {
    return {
      photographerId: payload.photographerId || photographerUser?.linkedCreatorId || null,
      photographerUserId: photographerUser?.id || payload.photographerUserId || null,
      photographerName: payload.photographerName || photographerUser?.name || 'Photographer',
      photographerImageUrl: payload.photographerImageUrl || photographerUser?.profileImageUrl || '',
      clientUserId: clientUser?.id || payload.clientUserId || null,
      clientName: payload.clientName || clientUser?.name || 'Client',
      clientImageUrl: payload.clientImageUrl || clientUser?.profileImageUrl || '',
    }
  }

  function startConversation(payload) {
    if (!currentUser) {
      return null
    }

    const sentAt = new Date().toISOString()
    const isClientSender = currentUser.role === 'client'
    const photographerUser = isClientSender ? findPhotographerUser(users, payload) : currentUser
    const clientUser = isClientSender ? currentUser : findClientUser(users, payload)
    const conversationId = `conversation-${Date.now()}`
    const nextStage = 'Quoting'

    const participantFields = buildConversationTargetDetails(payload, photographerUser, clientUser)

    const outgoingMessage = {
      id: `message-${Date.now()}`,
      sender: currentUser.role,
      text: payload.message,
      sentAt,
      stylePhotoUrls: payload.stylePhotoUrls || [],
    }

    const shootTypeLabel = typeof payload.shootType === 'string' && payload.shootType.trim()
      ? payload.shootType.trim().toLowerCase()
      : 'upcoming'

    const automatedReply = {
      id: `message-${Date.now()}-reply`,
      sender: currentUser.role === 'client' ? 'photographer' : 'client',
      text: currentUser.role === 'client'
        ? `Thanks for reaching out about your ${shootTypeLabel} shoot. I will review your details and reply soon.`
        : `Thanks for the update about the ${shootTypeLabel} shoot. I will review the details and get back to you soon.`,
      sentAt: new Date(Date.now() + 1000).toISOString(),
    }

    const sharedDetails = {
      ...payload,
      ...participantFields,
    }

    const nextUsers = users.map((user) => {
      const isCurrentUser = user.id === currentUser.id
      const isPhotographerRecipient = photographerUser && user.id === photographerUser.id
      const isClientRecipient = clientUser && user.id === clientUser.id
      const isParticipant = isCurrentUser || isPhotographerRecipient || isClientRecipient

      if (!isParticipant) {
        return user
      }

      const existingConversation = (user.conversations || []).find((conversation) => conversation.id === payload.conversationId)
        || (user.conversations || []).find((conversation) =>
          participantFields.photographerUserId && participantFields.clientUserId
            ? conversation.photographerUserId === participantFields.photographerUserId && conversation.clientUserId === participantFields.clientUserId
            : false,
        )

      const baseMessages = existingConversation?.messages || []
      const newMessages = existingConversation ? [...baseMessages, outgoingMessage] : [outgoingMessage, automatedReply]
      const actualConversationId = existingConversation?.id || conversationId
      
        const updatedConversation = {
        ...(existingConversation || {}),
        id: actualConversationId,
        ...participantFields,
        latestPreview: payload.message,
        latestAt: sentAt,
        updatedAt: sentAt,
        unread: user.id === currentUser.id ? false : true,
        stage: payload.quoteRequest ? 'Quoting' : normalizeConversationStage(existingConversation?.stage),
        details: {
          ...(existingConversation?.details || {}),
          ...sharedDetails,
        },
        messages: newMessages,
      }

      const nextConversations = existingConversation
        ? user.conversations.map((conversation) =>
            conversation.id === existingConversation.id ? updatedConversation : conversation,
          )
        : [updatedConversation, ...(user.conversations || [])]

      const nextQuoteRequests = payload.quoteRequest && user.role === 'client'
        ? [
            {
              id: `quote-request-${Date.now()}-${user.id}`,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              stage: 'Quoting',
              conversationId: actualConversationId,
              ...payload.quoteRequest,
            },
            ...(user.quoteRequests || []),
          ]
        : user.quoteRequests

      return {
        ...user,
        conversations: nextConversations,
        quoteRequests: nextQuoteRequests,
      }
    })

    persistUsers(nextUsers, getChangedUsers(users, nextUsers))
    return nextUsers.find((user) => user.id === currentUser.id)
  }

  function sendConversationReply(conversationId, text, stylePhotoUrls = []) {
    if (!currentUser) {
      return null
    }

    const updatedAt = new Date().toISOString()

    const nextUsers = users.map((user) => ({
      ...user,
      conversations: (user.conversations || []).map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              latestPreview: text,
              latestAt: updatedAt,
              updatedAt,
              unread: user.id === currentUser.id ? false : true,
              stage: normalizeConversationStage(conversation.stage),
              messages: [
                ...conversation.messages,
                {
                  id: `message-${Date.now()}-${user.id}`,
                  sender: currentUser.role,
                  text,
                  sentAt: updatedAt,
                  stylePhotoUrls,
                },
              ],
            }
          : conversation,
      ),
    }))

    persistUsers(nextUsers, getChangedUsers(users, nextUsers))
    return nextUsers.find((user) => user.id === currentUser.id)
  }

  function updateConversationDetails(conversationId, details) {
    if (!currentUser) {
      return null
    }

    const updatedAt = new Date().toISOString()

    const nextUsers = users.map((user) => ({
      ...user,
      conversations: (user.conversations || []).map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              updatedAt,
              details: {
                ...conversation.details,
                ...details,
              },
            }
          : conversation,
      ),
      bookings: (user.bookings || []).map((booking) =>
        booking.conversationId === conversationId
          ? {
              ...booking,
              updatedAt,
              preparationNotes:
                details.preparationNotes !== undefined
                  ? details.preparationNotes
                  : booking.preparationNotes,
            }
          : booking,
      ),
    }))

    persistUsers(nextUsers, getChangedUsers(users, nextUsers))
    return nextUsers.find((user) => user.id === currentUser.id)
  }

  function sendConversationQuote(conversationId, quotePayload) {
    if (!currentUser) {
      return null
    }

    const updatedAt = new Date().toISOString()
    const quoteId = `quote-${Date.now()}`
    const quoteRecord = {
      quoteId,
      packageName: quotePayload.packageName || 'Custom package',
      packagePrice: quotePayload.packagePrice || '',
      depositAmount: quotePayload.depositAmount || '',
      deliverables: normalizeDeliverablesForBooking(quotePayload.deliverables),
      note: quotePayload.note || '',
      shootType: quotePayload.shootType || '',
      location: quotePayload.location || '',
      date: quotePayload.date || '',
      time: quotePayload.time || '',
      estimatedDuration: quotePayload.estimatedDuration || '',
      numberOfPhotographers: quotePayload.numberOfPhotographers || '',
      endTime: quotePayload.endTime || addDurationToTime(quotePayload.time || '', quotePayload.estimatedDuration || ''),
      status: 'pending',
      sentAt: updatedAt,
    }

    const nextUsers = users.map((user) => ({
      ...user,
      conversations: (user.conversations || []).map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              latestPreview: `Final quotation sent${quoteRecord.packagePrice ? `: ${quoteRecord.packagePrice}` : ''}`,
              latestAt: updatedAt,
              updatedAt,
              unread: user.id === currentUser.id ? false : true,
              stage: 'Quoting',
              details: {
                ...conversation.details,
                pendingQuote: quoteRecord,
                quoteAmount: quoteRecord.packagePrice,
                packageName: quoteRecord.packageName,
                depositAmount: quoteRecord.depositAmount,
                deliverables: quoteRecord.deliverables,
                shootType: quotePayload.shootType || conversation.details?.shootType || '',
                location: quotePayload.location || conversation.details?.location || '',
                date: quotePayload.date || conversation.details?.date || '',
                time: quotePayload.time || conversation.details?.time || '',
                estimatedDuration: quotePayload.estimatedDuration || conversation.details?.estimatedDuration || '',
                numberOfPhotographers: quotePayload.numberOfPhotographers || conversation.details?.numberOfPhotographers || '',
                endTime:
                  quotePayload.endTime ||
                  addDurationToTime(
                    quotePayload.time || conversation.details?.time || '',
                    quotePayload.estimatedDuration || conversation.details?.estimatedDuration || '',
                  ) ||
                  conversation.details?.endTime ||
                  '',
              },
              messages: [
                ...conversation.messages,
                {
                  id: `message-${Date.now()}-${user.id}`,
                  sender: currentUser.role,
                  kind: 'quote',
                  text: quoteRecord.note || 'Final quotation ready for review.',
                  sentAt: updatedAt,
                  quote: quoteRecord,
                },
              ],
            }
          : conversation,
      ),
      quoteRequests: (user.quoteRequests || []).map((request) =>
        request.conversationId === conversationId
          ? {
              ...request,
              quoteAmount: quoteRecord.packagePrice,
              updatedAt,
            }
          : request,
      ),
    }))

    persistUsers(nextUsers, getChangedUsers(users, nextUsers))
    return nextUsers.find((user) => user.id === currentUser.id)
  }

  function respondToConversationQuote(conversationId, decision) {
    if (!currentUser) {
      return null
    }

    const normalizedDecision = decision === 'accepted' ? 'accepted' : 'rejected'
    const updatedAt = new Date().toISOString()

    const sourceConversation = currentUser.conversations?.find((conversation) => conversation.id === conversationId)

    if (!sourceConversation?.details?.pendingQuote) {
      return null
    }

    const photographerUser = users.find((user) => user.id === sourceConversation.photographerUserId) || null
    const clientUser = users.find((user) => user.id === sourceConversation.clientUserId) || null
    const acceptedBooking =
      normalizedDecision === 'accepted'
        ? buildBookingFromConversation(sourceConversation, {
            quoteId: sourceConversation.details.pendingQuote.quoteId,
            packageName: sourceConversation.details.pendingQuote.packageName,
            finalPrice: sourceConversation.details.pendingQuote.packagePrice,
            depositAmount: sourceConversation.details.pendingQuote.depositAmount,
            deliverables: sourceConversation.details.pendingQuote.deliverables,
            shootType: sourceConversation.details.pendingQuote.shootType || sourceConversation.details?.shootType,
            location: sourceConversation.details.pendingQuote.location || sourceConversation.details?.location,
            shootDate: sourceConversation.details.pendingQuote.date || sourceConversation.details?.date,
            startTime: sourceConversation.details.pendingQuote.time || sourceConversation.details?.time,
            endTime: sourceConversation.details.pendingQuote.endTime || sourceConversation.details?.endTime,
            duration: sourceConversation.details.pendingQuote.estimatedDuration || sourceConversation.details?.estimatedDuration,
            numberOfPhotographers:
              sourceConversation.details.pendingQuote.numberOfPhotographers || sourceConversation.details?.numberOfPhotographers,
            photographerEmail: photographerUser?.email || '',
            photographerPhone: photographerUser?.phone || '',
            photographerBusinessName:
              photographerUser?.photographerProfile?.name || photographerUser?.name || sourceConversation.photographerName,
            clientEmail: clientUser?.email || '',
            clientPhone: clientUser?.phone || '',
          })
        : null

    const nextUsers = users.map((user) => {
      const isParticipant =
        user.id === sourceConversation.photographerUserId ||
        user.id === sourceConversation.clientUserId

      const existingBooking = acceptedBooking
        ? (user.bookings || []).find((booking) => booking.conversationId === conversationId)
        : null

      return {
        ...user,
        bookings: acceptedBooking && isParticipant
          ? existingBooking
            ? (user.bookings || []).map((booking) =>
                booking.conversationId === conversationId
                  ? {
                      ...booking,
                      ...acceptedBooking,
                      id: booking.id,
                      createdAt: booking.createdAt,
                      updatedAt,
                      status: 'confirmed',
                    }
                  : booking,
              )
            : [acceptedBooking, ...(user.bookings || [])]
          : user.bookings || [],
        conversations: (user.conversations || []).map((conversation) => {
          if (conversation.id !== conversationId) {
            return conversation
          }

          const pendingQuote = conversation.details?.pendingQuote

          if (!pendingQuote) {
            return conversation
          }

          return {
            ...conversation,
            latestPreview: normalizedDecision === 'accepted' ? 'Quotation accepted.' : 'Quotation rejected.',
            latestAt: updatedAt,
            updatedAt,
            unread: user.id === currentUser.id ? false : true,
            stage: normalizedDecision === 'accepted' ? 'Shoot Prep' : 'Quoting',
            bookingId: normalizedDecision === 'accepted' ? acceptedBooking?.id || conversation.bookingId : conversation.bookingId,
            bookingStatus: normalizedDecision === 'accepted' ? 'confirmed' : conversation.bookingStatus,
            details: {
              ...conversation.details,
              packageId:
                normalizedDecision === 'accepted' ? acceptedBooking?.packageId || conversation.details?.packageId || '' : conversation.details?.packageId,
              packageName: pendingQuote.packageName || conversation.details?.packageName || '',
              agreedPrice:
                normalizedDecision === 'accepted'
                  ? acceptedBooking?.finalPrice || parseMoneyValue(pendingQuote.packagePrice)
                  : conversation.details?.agreedPrice,
              depositAmount: pendingQuote.depositAmount || conversation.details?.depositAmount || '',
              deliverables: pendingQuote.deliverables || conversation.details?.deliverables || [],
              endTime:
                pendingQuote.endTime ||
                conversation.details?.endTime ||
                addDurationToTime(
                  pendingQuote.time || conversation.details?.time || '',
                  pendingQuote.estimatedDuration || conversation.details?.estimatedDuration || '',
                ) ||
                '',
              pendingQuote: {
                ...pendingQuote,
                status: normalizedDecision,
                respondedAt: updatedAt,
                acceptedAt: normalizedDecision === 'accepted' ? updatedAt : pendingQuote.acceptedAt,
              },
            },
            messages: [
              ...conversation.messages,
              {
                id: `message-${Date.now()}-${user.id}`,
                sender: currentUser.role,
                kind: 'quote-response',
                text: normalizedDecision === 'accepted' ? 'Quotation accepted.' : 'Quotation rejected.',
                sentAt: updatedAt,
                quoteResponse: {
                  status: normalizedDecision,
                  quoteId: pendingQuote.quoteId,
                },
              },
            ],
          }
        }),
        quoteRequests: (user.quoteRequests || []).map((request) =>
          request.conversationId === conversationId
            ? {
                ...request,
                stage: normalizedDecision === 'accepted' ? 'Shoot Prep' : 'Quoting',
                updatedAt,
                bookingId: normalizedDecision === 'accepted' ? acceptedBooking?.id || request.bookingId : request.bookingId,
              }
            : request,
        ),
      }
    })

    persistUsers(nextUsers, getChangedUsers(users, nextUsers))
    return nextUsers.find((user) => user.id === currentUser.id)
  }

  function updateConversationStage(conversationId, stage) {
    if (!currentUser) {
      return null
    }

    const nextStage = normalizeConversationStage(stage)
    const updatedAt = new Date().toISOString()

    const nextUsers = users.map((user) => ({
      ...user,
      conversations: (user.conversations || []).map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              stage: nextStage,
              updatedAt,
            }
          : conversation,
      ),
      quoteRequests: (user.quoteRequests || []).map((request) =>
        request.conversationId === conversationId
          ? {
              ...request,
              stage: nextStage,
              updatedAt,
            }
          : request,
      ),
    }))

    persistUsers(nextUsers)
    return nextUsers.find((user) => user.id === currentUser.id)
  }

  function createBookingFromConversation(conversationId, overrides = {}) {
    if (!currentUser) {
      return null
    }

    const sourceConversation = currentUser.conversations?.find((conversation) => conversation.id === conversationId)

    if (!sourceConversation) {
      throw new Error('Conversation not found.')
    }

    const photographerUser = users.find((user) => user.id === sourceConversation.photographerUserId) || null
    const clientUser = users.find((user) => user.id === sourceConversation.clientUserId) || null
    const participantBooking = buildBookingFromConversation(sourceConversation, {
      packageName: overrides.packageName || sourceConversation.details?.pendingQuote?.packageName || sourceConversation.details?.packageName,
      finalPrice: overrides.finalPrice ?? sourceConversation.details?.pendingQuote?.packagePrice,
      depositAmount: overrides.depositAmount ?? sourceConversation.details?.pendingQuote?.depositAmount,
      deliverables: overrides.deliverables || sourceConversation.details?.pendingQuote?.deliverables,
      photographerEmail: photographerUser?.email || '',
      photographerPhone: photographerUser?.phone || '',
      photographerBusinessName: photographerUser?.photographerProfile?.name || photographerUser?.name || sourceConversation.photographerName,
      clientEmail: clientUser?.email || '',
      clientPhone: clientUser?.phone || '',
      ...overrides,
    })
    const updatedAt = new Date().toISOString()

    const nextUsers = users.map((user) => {
      const isParticipant =
        user.id === currentUser.id ||
        user.id === sourceConversation.photographerUserId ||
        user.id === sourceConversation.clientUserId

      if (!isParticipant) {
        return user
      }

      const existingBooking = (user.bookings || []).find((booking) => booking.conversationId === conversationId)
      const bookingRecord = existingBooking
        ? {
            ...existingBooking,
            ...participantBooking,
            id: existingBooking.id,
            createdAt: existingBooking.createdAt,
            updatedAt,
            status: existingBooking.status === 'completed' || existingBooking.status === 'cancelled'
              ? existingBooking.status
              : 'confirmed',
          }
        : participantBooking

      return {
        ...user,
        bookings: existingBooking
          ? (user.bookings || []).map((booking) => (booking.conversationId === conversationId ? bookingRecord : booking))
          : [bookingRecord, ...(user.bookings || [])],
        conversations: (user.conversations || []).map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                stage: 'Shoot Prep',
                updatedAt,
                bookingId: bookingRecord.id,
                bookingStatus: bookingRecord.status,
                details: {
                  ...conversation.details,
                  packageId: bookingRecord.packageId,
                  packageName: bookingRecord.packageName,
                  agreedPrice: bookingRecord.finalPrice,
                  depositAmount: bookingRecord.depositAmount,
                  deliveryTimeframe: bookingRecord.deliveryTimeframe,
                  numberOfPhotographers: bookingRecord.numberOfPhotographers,
                  pendingQuote: conversation.details?.pendingQuote
                    ? {
                        ...conversation.details.pendingQuote,
                        status: 'accepted',
                        acceptedAt: updatedAt,
                      }
                    : conversation.details?.pendingQuote,
                },
              }
            : conversation,
        ),
        quoteRequests: (user.quoteRequests || []).map((request) =>
          request.conversationId === conversationId
            ? {
                ...request,
                stage: 'Shoot Prep',
                updatedAt,
                bookingId: bookingRecord.id,
              }
            : request,
        ),
      }
    })

    persistUsers(nextUsers, getChangedUsers(users, nextUsers))
    return nextUsers.find((user) => user.id === currentUser.id)?.bookings?.find((booking) => booking.conversationId === conversationId) || null
  }

  function updateBookingStatus(bookingId, status) {
    if (!currentUser) {
      return null
    }

    const nextStatus = ['confirmed', 'completed', 'cancelled'].includes(status) ? status : 'confirmed'
    const updatedAt = new Date().toISOString()
    const sourceBooking =
      users.flatMap((user) => user.bookings || []).find((booking) => booking.id === bookingId) || null

    if (!sourceBooking) {
      return null
    }

    const targetConversationId = sourceBooking.conversationId

    const nextUsers = users.map((user) => {
      const targetBooking = (user.bookings || []).find(
        (booking) => booking.id === bookingId || booking.conversationId === targetConversationId,
      )

      if (!targetBooking) {
        return user
      }

      if (nextStatus === 'completed' && currentUser.role !== 'photographer') {
        return user
      }

      if (targetBooking.status === 'completed' && nextStatus === 'cancelled') {
        return user
      }

      const nextConversationStage =
        nextStatus === 'confirmed'
          ? 'Shoot Prep'
          : nextStatus === 'completed'
            ? 'Finished'
            : 'Quoting'

      return {
        ...user,
        bookings: (user.bookings || []).map((booking) =>
          booking.id === bookingId || booking.conversationId === targetConversationId
            ? {
                ...booking,
                status: nextStatus,
                updatedAt,
                completedAt: nextStatus === 'completed' ? updatedAt : booking.completedAt || '',
                cancelledAt: nextStatus === 'cancelled' ? updatedAt : '',
              }
            : booking,
        ),
        conversations: (user.conversations || []).map((conversation) =>
          conversation.id === targetConversationId
            ? {
                ...conversation,
                updatedAt,
                stage: nextConversationStage,
                bookingStatus: nextStatus,
              }
            : conversation,
        ),
        quoteRequests: (user.quoteRequests || []).map((request) =>
          request.conversationId === targetConversationId
            ? {
                ...request,
                stage: nextConversationStage,
                updatedAt,
              }
            : request,
        ),
      }
    })

    persistUsers(nextUsers, getChangedUsers(users, nextUsers))
    return nextUsers.find((user) => user.id === currentUser.id)?.bookings?.find((booking) => booking.id === bookingId) || null
  }

  function submitBookingReview(bookingId, payload = {}) {
    if (!currentUser || currentUser.role !== 'client') {
      return null
    }

    const sourceBooking =
      users.flatMap((user) => user.bookings || []).find((booking) => booking.id === bookingId) || null

    if (!sourceBooking || sourceBooking.status !== 'completed') {
      return null
    }

    const rating = normalizeReviewRating(payload.rating)
    const comment = typeof payload.comment === 'string' ? payload.comment.trim() : ''
    const tags = Array.isArray(payload.tags)
      ? payload.tags
          .map((tag) => (typeof tag === 'string' ? tag.trim() : ''))
          .filter(Boolean)
      : []

    if (!rating || !comment) {
      return null
    }

    const updatedAt = new Date().toISOString()
    const existingReview = sourceBooking.review || null
    const reviewRecord = {
      id: existingReview?.id || `review-${Date.now()}`,
      bookingId: sourceBooking.id,
      conversationId: sourceBooking.conversationId,
      photographerUserId: sourceBooking.photographerUserId || sourceBooking.photographerId || '',
      clientId: currentUser.id,
      clientName: currentUser.name || 'Client',
      clientImageUrl: currentUser.profileImageUrl || '',
      shootType: sourceBooking.shootType || '',
      packageName: sourceBooking.packageName || '',
      rating,
      comment,
      tags,
      createdAt: existingReview?.createdAt || updatedAt,
      updatedAt,
    }

    const nextUsers = users.map((user) => {
      const isPhotographerTarget =
        user.id === reviewRecord.photographerUserId ||
        user.id === sourceBooking.photographerUserId ||
        user.id === sourceBooking.photographerId

      return {
        ...user,
        bookings: (user.bookings || []).map((booking) =>
          booking.conversationId === sourceBooking.conversationId
            ? {
                ...booking,
                review: reviewRecord,
                reviewSubmittedAt: updatedAt,
              }
            : booking,
        ),
        receivedReviews: isPhotographerTarget
          ? (() => {
              const currentReviews = user.receivedReviews || []
              const existingIndex = currentReviews.findIndex(
                (review) =>
                  review.bookingId === reviewRecord.bookingId ||
                  review.conversationId === reviewRecord.conversationId,
              )

              if (existingIndex === -1) {
                return [reviewRecord, ...currentReviews]
              }

              return currentReviews.map((review, index) =>
                index === existingIndex ? reviewRecord : review,
              )
            })()
          : user.receivedReviews || [],
      }
    })

    persistUsers(nextUsers, getChangedUsers(users, nextUsers))
    return reviewRecord
  }

  function markConversationRead(conversationId) {
    return updateCurrentUser((user) => ({
      ...user,
      conversations: user.conversations.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              unread: false,
            }
          : conversation,
      ),
    }))
  }

  function deleteConversation(conversationId) {
    if (!currentUser) {
      return null
    }

    return updateCurrentUser((user) => ({
      ...user,
      conversations: (user.conversations || []).filter((conversation) => conversation.id !== conversationId),
      quoteRequests: (user.quoteRequests || []).filter((request) => request.conversationId !== conversationId),
    }))
  }

  const value = {
    currentUser,
    isAuthenticated: Boolean(currentUser),
    users,
    jobRequests,
    publicPhotographerProfiles,
    isPublicPhotographerProfilesLoaded,
    isJobRequestsLoaded,
    signup,
    login,
    logout,
    switchRole,
    toggleShortlist,
    addSmartMatchRequest,
    addQuoteRequest,
    addPostedJobRequest,
    removePostedJobRequest,
    updateProfile,
    updatePortfolioCollections,
    updatePhotographerPackages,
    updateBlockedDates,
    updatePhotographerProfileSettings,
    authPrompt,
    openAuthPrompt,
    closeAuthPrompt,
    messageComposer,
    openMessageComposer,
    closeMessageComposer,
    buildConversationTargetDetails,
    startConversation,
    sendConversationReply,
    sendConversationQuote,
    respondToConversationQuote,
    updateConversationDetails,
    updateConversationStage,
    createBookingFromConversation,
    updateBookingStatus,
    submitBookingReview,
    markConversationRead,
    deleteConversation,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
