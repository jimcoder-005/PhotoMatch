import { supabase } from './supabase'

const TABLE_NAME = 'photographer_public_profiles'

function ensureSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }
}

function sanitizePhotographerProfile(profile = {}) {
  return {
    ...profile,
    updatedAt: profile.updatedAt || new Date().toISOString(),
  }
}

function normalizeDateKey(value) {
  if (!value || typeof value !== 'string') {
    return ''
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value
  }

  const parsedDate = new Date(value)

  if (Number.isNaN(parsedDate.getTime())) {
    return ''
  }

  const year = parsedDate.getFullYear()
  const month = String(parsedDate.getMonth() + 1).padStart(2, '0')
  const day = String(parsedDate.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getBookedDateKeys(user) {
  const bookedDateKeys = []

  ;(user?.bookings || []).forEach((booking) => {
    if (!booking || booking.status === 'cancelled') {
      return
    }

    const normalizedDateKey = normalizeDateKey(booking.shootDate)

    if (!normalizedDateKey) {
      return
    }

    if (!bookedDateKeys.includes(normalizedDateKey)) {
      bookedDateKeys.push(normalizedDateKey)
    }
  })

  return bookedDateKeys.sort()
}

export function buildPhotographerPublicProfileRecord(user) {
  if (!user || user.role !== 'photographer') {
    return null
  }

  const photographerProfile = sanitizePhotographerProfile(user.photographerProfile || {})
  const profileImageUrl = user.profileImageUrl || photographerProfile.profilePhoto || ''
  const portfolioCollections = Array.isArray(user.portfolioCollections) && user.portfolioCollections.length
    ? user.portfolioCollections
    : Array.isArray(photographerProfile.portfolioCollections)
      ? photographerProfile.portfolioCollections
      : []
  const bookedDates = getBookedDateKeys(user)

  return {
    user_id: user.id,
    email: user.email || '',
    name: photographerProfile.name || user.name || '',
    phone: photographerProfile.phone || user.phone || '',
    linked_creator_id: user.linkedCreatorId || null,
    profile_image_url: profileImageUrl,
    profile_data: {
      ...photographerProfile,
      portfolioCollections,
      blockedDates: Array.isArray(user.blockedDates) ? user.blockedDates : [],
      bookedDates,
      profilePhoto: profileImageUrl,
      email: user.email || photographerProfile.email || '',
      phone: photographerProfile.phone || user.phone || '',
      name: photographerProfile.name || user.name || '',
    },
  }
}

export function mapPhotographerPublicProfileRow(row) {
  if (!row) {
    return null
  }

  const profileData = sanitizePhotographerProfile(row.profile_data || {})
  const profileImageUrl = row.profile_image_url || profileData.profilePhoto || ''
  const email = row.email || profileData.email || ''
  const phone = row.phone || profileData.phone || ''
  const name = row.name || profileData.name || ''

  return {
    userId: row.user_id || '',
    linkedCreatorId: row.linked_creator_id || null,
    email,
    phone,
    name,
    profileImageUrl,
    photographerProfile: {
      ...profileData,
      portfolioCollections: Array.isArray(profileData.portfolioCollections) ? profileData.portfolioCollections : [],
      blockedDates: Array.isArray(profileData.blockedDates) ? profileData.blockedDates : [],
      bookedDates: Array.isArray(profileData.bookedDates) ? profileData.bookedDates : [],
      email,
      phone,
      name,
      profilePhoto: profileImageUrl,
      updatedAt: row.updated_at || profileData.updatedAt || '',
    },
  }
}

export async function fetchPhotographerPublicProfile({ userId, email }) {
  if (!supabase) {
    return null
  }

  let data = null
  let error = null

  if (userId) {
    const response = await supabase
      .from(TABLE_NAME)
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()

    data = response.data
    error = response.error
  }

  if (!data && !error && email) {
    const response = await supabase
      .from(TABLE_NAME)
      .select('*')
      .eq('email', email.trim().toLowerCase())
      .maybeSingle()

    data = response.data
    error = response.error
  }

  if (error) {
    throw error
  }

  return mapPhotographerPublicProfileRow(data)
}

export async function fetchPhotographerPublicProfiles() {
  if (!supabase) {
    return []
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('updated_at', { ascending: false })

  if (error) {
    throw error
  }

  return (data || []).map(mapPhotographerPublicProfileRow).filter(Boolean)
}

export async function upsertPhotographerPublicProfile(record) {
  ensureSupabase()

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .upsert(record, { onConflict: 'user_id' })
    .select()
    .single()

  if (error) {
    throw error
  }

  return mapPhotographerPublicProfileRow(data)
}
