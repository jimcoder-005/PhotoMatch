import { supabase } from './supabase'

const TABLE_NAME = 'job_requests'

function ensureSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }
}

function sanitizeArray(value) {
  return Array.isArray(value) ? value : []
}

function buildJobRequestRow(job) {
  return {
    id: job.id,
    client_user_id: job.clientUserId || '',
    client_name: job.clientName || 'Client',
    client_image_url: job.clientImageUrl || '',
    title: job.title || '',
    photography_type: job.photographyType || '',
    location_name: job.locationName || '',
    budget_min: Number(job.budgetMin || 0),
    budget_max: Number(job.budgetMax || 0),
    shoot_date: job.shootDate || '',
    start_time: job.startTime || '',
    end_time: job.endTime || '',
    duration: job.duration || '',
    status: job.status || 'New',
    service: job.service || 'Photography',
    summary: job.summary || '',
    description: job.description || '',
    details: {
      ...job,
      deliverables: job.deliverables || '',
      answers: job.answers || {},
    },
    created_at: job.createdAt || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

function mapJobRequestRow(row) {
  if (!row) {
    return null
  }

  const details = row.details || {}

  return {
    ...details,
    id: row.id || details.id,
    clientUserId: row.client_user_id || details.clientUserId || '',
    clientName: row.client_name || details.clientName || 'Client',
    clientImageUrl: row.client_image_url || details.clientImageUrl || '',
    title: row.title || details.title || '',
    photographyType: row.photography_type || details.photographyType || '',
    locationName: row.location_name || details.locationName || '',
    budgetMin: row.budget_min ?? details.budgetMin ?? 0,
    budgetMax: row.budget_max ?? details.budgetMax ?? 0,
    shootDate: row.shoot_date || details.shootDate || '',
    startTime: row.start_time || details.startTime || '',
    endTime: row.end_time || details.endTime || '',
    duration: row.duration || details.duration || '',
    status: row.status || details.status || 'New',
    service: row.service || details.service || 'Photography',
    summary: row.summary || details.summary || '',
    description: row.description || details.description || '',
    deliverables: details.deliverables || '',
    answers: details.answers || {},
    createdAt: row.created_at || details.createdAt || new Date().toISOString(),
    updatedAt: row.updated_at || details.updatedAt || new Date().toISOString(),
  }
}

export async function fetchJobRequests() {
  if (!supabase) {
    return []
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw error
  }

  return sanitizeArray(data).map(mapJobRequestRow).filter(Boolean)
}

export async function createJobRequest(job) {
  ensureSupabase()

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert(buildJobRequestRow(job))
    .select('*')
    .single()

  if (error) {
    throw error
  }

  return mapJobRequestRow(data)
}

export async function upsertJobRequests(jobs) {
  ensureSupabase()

  const rows = sanitizeArray(jobs).map(buildJobRequestRow)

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

  return sanitizeArray(data).map(mapJobRequestRow).filter(Boolean)
}

export async function deleteJobRequest(jobId) {
  ensureSupabase()

  if (!jobId) {
    return
  }

  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('id', jobId)

  if (error) {
    throw error
  }
}
