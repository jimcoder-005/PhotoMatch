import { supabase } from './supabase'

const TABLE_NAME = 'app_users'

function ensureSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }
}

function sanitizeArray(value) {
  return Array.isArray(value) ? value : []
}

function sanitizePhotographerProfile(value) {
  return value && typeof value === 'object' ? value : null
}

function sanitizeAppUser(user = {}) {
  return {
    ...user,
    shortlistedCreatorIds: sanitizeArray(user.shortlistedCreatorIds),
    smartMatchRequests: sanitizeArray(user.smartMatchRequests),
    quoteRequests: sanitizeArray(user.quoteRequests),
    postedJobRequests: sanitizeArray(user.postedJobRequests),
    conversations: sanitizeArray(user.conversations),
    bookings: sanitizeArray(user.bookings),
    portfolioCollections: sanitizeArray(user.portfolioCollections),
    photographerPackages: sanitizeArray(user.photographerPackages),
    blockedDates: sanitizeArray(user.blockedDates),
    photographerProfile: sanitizePhotographerProfile(user.photographerProfile),
  }
}

function buildAppUserRow(user) {
  const sanitizedUser = sanitizeAppUser(user)
  const profileImageUrl =
    sanitizedUser.profileImageUrl ||
    sanitizedUser.photographerProfile?.profilePhoto ||
    ''

  return {
    id: sanitizedUser.id,
    email: sanitizedUser.email || '',
    name: sanitizedUser.name || '',
    role: sanitizedUser.role || 'client',
    phone: sanitizedUser.phone || '',
    linked_creator_id: sanitizedUser.linkedCreatorId || null,
    profile_image_url: profileImageUrl,
    user_data: {
      ...sanitizedUser,
      profileImageUrl,
    },
    created_at: sanitizedUser.createdAt || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

function mapAppUserRow(row) {
  if (!row) {
    return null
  }

  const userData = sanitizeAppUser(row.user_data || {})
  const profileImageUrl = row.profile_image_url || userData.profileImageUrl || userData.photographerProfile?.profilePhoto || ''

  return sanitizeAppUser({
    ...userData,
    id: row.id || userData.id,
    email: row.email || userData.email || '',
    name: row.name || userData.name || '',
    role: row.role || userData.role || 'client',
    phone: row.phone || userData.phone || '',
    linkedCreatorId: row.linked_creator_id || userData.linkedCreatorId || null,
    profileImageUrl,
    createdAt: row.created_at || userData.createdAt || new Date().toISOString(),
    updatedAt: row.updated_at || userData.updatedAt || new Date().toISOString(),
    photographerProfile: userData.photographerProfile
      ? {
          ...userData.photographerProfile,
          profilePhoto: profileImageUrl || userData.photographerProfile.profilePhoto || '',
        }
      : null,
  })
}

export async function fetchAppUsers() {
  if (!supabase) {
    return []
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('created_at', { ascending: true })

  if (error) {
    throw error
  }

  return (data || []).map(mapAppUserRow).filter(Boolean)
}

export async function upsertAppUsers(users) {
  ensureSupabase()

  const rows = sanitizeArray(users).map(buildAppUserRow)

  if (!rows.length) {
    return []
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .upsert(rows, { onConflict: 'id' })
    .select('*')

  if (error) {
    throw error
  }

  return (data || []).map(mapAppUserRow).filter(Boolean)
}

export async function deleteAppUsers(userIds) {
  ensureSupabase()

  const ids = sanitizeArray(userIds).filter(Boolean)

  if (!ids.length) {
    return
  }

  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .in('id', ids)

  if (error) {
    throw error
  }
}
