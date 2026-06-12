import { fetchPhotographerPublicProfiles } from './photographerPublicProfiles'
import { supabase } from './supabase'

const TABLE_NAME = 'portfolio_images'
const BUCKET_NAME = 'portfolio-images'

function ensureSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }
}

function normalizeList(value) {
  return Array.isArray(value) ? value.filter(Boolean) : []
}

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function slugifySegment(value, fallback = 'item') {
  const normalizedValue = normalizeText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return normalizedValue || fallback
}

function getFileExtension(file) {
  const fileName = typeof file?.name === 'string' ? file.name : ''
  const extension = fileName.includes('.') ? fileName.split('.').pop() : ''
  return extension ? extension.toLowerCase() : 'webp'
}

function mapPortfolioImageRow(row) {
  if (!row) {
    return null
  }

  return {
    id: row.id,
    photographerId: row.photographer_id,
    imageUrl: row.image_url || '',
    imagePath: row.image_path || '',
    eventType: row.event_type || '',
    title: row.title || '',
    caption: row.caption || '',
    displayOrder: Number.isFinite(row.display_order) ? row.display_order : 0,
    createdAt: row.created_at || '',
  }
}

function buildPhotoPreview(row, photographerName) {
  return {
    id: row.id,
    image: row.imageUrl,
    title: row.title || row.eventType || 'Portfolio image',
    photographer: photographerName || 'Photographer',
  }
}

function getPhotographerName(profileByUserId, photographerId) {
  const matchedProfile = profileByUserId.get(photographerId)
  return matchedProfile?.name || matchedProfile?.photographerProfile?.name || 'Photographer'
}

// Image files are uploaded to Supabase Storage first, then metadata is saved
// into the portfolio_images table so both Portfolio and Event pages share one source.
export async function uploadPortfolioImage({
  photographerId,
  file,
  eventType,
  title,
  caption,
  displayOrder = 0,
}) {
  ensureSupabase()

  if (!photographerId) {
    throw new Error('Missing photographer id.')
  }

  if (!(file instanceof Blob)) {
    throw new Error('Missing image file.')
  }

  const normalizedEventType = normalizeText(eventType)

  if (!normalizedEventType) {
    throw new Error('Missing event type.')
  }

  const fileExtension = getFileExtension(file)
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${fileExtension}`
  const imagePath = `${photographerId}/${slugifySegment(normalizedEventType, 'portfolio')}/${fileName}`

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(imagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    })

  if (uploadError) {
    throw uploadError
  }

  const { data: publicUrlData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(imagePath)

  const imageUrl = publicUrlData?.publicUrl || ''

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert({
      photographer_id: photographerId,
      image_url: imageUrl,
      image_path: imagePath,
      event_type: normalizedEventType,
      title: normalizeText(title) || normalizedEventType,
      caption: normalizeText(caption),
      display_order: displayOrder,
    })
    .select('*')
    .single()

  if (error) {
    await supabase.storage.from(BUCKET_NAME).remove([imagePath]).catch(() => null)
    throw error
  }

  return mapPortfolioImageRow(data)
}

export async function fetchPortfolioImagesByPhotographer(photographerId) {
  ensureSupabase()

  if (!photographerId) {
    return []
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('photographer_id', photographerId)
    .order('event_type', { ascending: true })
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true })

  if (error) {
    throw error
  }

  return normalizeList(data).map(mapPortfolioImageRow).filter(Boolean)
}

// The public Event page groups rows by event_type + photographer_id so each
// photographer's category gallery is rendered as its own showcase row.
export async function fetchEventGalleryImages() {
  ensureSupabase()

  const [{ data, error }, publicProfiles] = await Promise.all([
    supabase
      .from(TABLE_NAME)
      .select('*')
      .order('event_type', { ascending: true })
      .order('photographer_id', { ascending: true })
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    fetchPhotographerPublicProfiles().catch(() => []),
  ])

  if (error) {
    throw error
  }

  const profileByUserId = new Map(
    normalizeList(publicProfiles).map((profile) => [profile.userId, profile]),
  )
  const groups = new Map()

  normalizeList(data)
    .map(mapPortfolioImageRow)
    .filter(Boolean)
    .forEach((row) => {
      const groupKey = `${row.photographerId}::${row.eventType.toLowerCase()}`
      const photographerName = getPhotographerName(profileByUserId, row.photographerId)
      const existingGroup = groups.get(groupKey)

      if (!existingGroup) {
        groups.set(groupKey, {
          collectionId: groupKey,
          ownerUserId: row.photographerId,
          eventType: row.eventType,
          name: row.title || row.eventType,
          description: row.caption || '',
          photographerNames: [photographerName],
          photoCount: 1,
          photos: [buildPhotoPreview(row, photographerName)],
        })
        return
      }

      existingGroup.photos.push(buildPhotoPreview(row, photographerName))
      existingGroup.photoCount += 1

      if (!existingGroup.description && row.caption) {
        existingGroup.description = row.caption
      }
    })

  return Array.from(groups.values())
}

export async function deletePortfolioImage(imageId, imagePath) {
  ensureSupabase()

  if (!imageId) {
    return
  }

  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('id', imageId)

  if (error) {
    throw error
  }

  if (imagePath) {
    await supabase.storage.from(BUCKET_NAME).remove([imagePath]).catch(() => null)
  }
}

export async function deletePortfolioImagesByEventType(photographerId, eventType) {
  ensureSupabase()

  if (!photographerId || !eventType) {
    return
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('id, image_path')
    .eq('photographer_id', photographerId)
    .eq('event_type', eventType)

  if (error) {
    throw error
  }

  const imageIds = normalizeList(data).map((row) => row.id).filter(Boolean)
  const imagePaths = normalizeList(data).map((row) => row.image_path).filter(Boolean)

  if (imageIds.length) {
    const { error: deleteError } = await supabase
      .from(TABLE_NAME)
      .delete()
      .eq('photographer_id', photographerId)
      .eq('event_type', eventType)

    if (deleteError) {
      throw deleteError
    }
  }

  if (imagePaths.length) {
    await supabase.storage.from(BUCKET_NAME).remove(imagePaths).catch(() => null)
  }
}

export async function deleteAllPortfolioImagesByPhotographer(photographerId) {
  ensureSupabase()

  if (!photographerId) {
    return
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('id, image_path')
    .eq('photographer_id', photographerId)

  if (error) {
    throw error
  }

  const imagePaths = normalizeList(data).map((row) => row.image_path).filter(Boolean)

  const { error: deleteError } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('photographer_id', photographerId)

  if (deleteError) {
    throw deleteError
  }

  if (imagePaths.length) {
    await supabase.storage.from(BUCKET_NAME).remove(imagePaths).catch(() => null)
  }
}
