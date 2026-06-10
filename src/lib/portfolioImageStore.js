import { supabase } from './supabase'

const DATABASE_NAME = 'photomatch-assets'
const DATABASE_VERSION = 1
const STORE_NAME = 'portfolio-images'
const TABLE_NAME = 'portfolio_assets'

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not available.'))
      return
    }

    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION)

    request.onupgradeneeded = () => {
      const database = request.result

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Could not open portfolio image store.'))
  })
}

function runTransaction(mode, handler) {
  return openDatabase().then(
    (database) =>
      new Promise((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, mode)
        const store = transaction.objectStore(STORE_NAME)

        transaction.oncomplete = () => {
          database.close()
          resolve()
        }

        transaction.onerror = () => {
          database.close()
          reject(transaction.error || new Error('Portfolio image transaction failed.'))
        }

        transaction.onabort = () => {
          database.close()
          reject(transaction.error || new Error('Portfolio image transaction was aborted.'))
        }

        handler(store, resolve, reject)
      }),
  )
}

function sanitizeAssetIds(assetIds) {
  return Array.isArray(assetIds) ? [...new Set(assetIds.filter(Boolean))] : []
}

function sanitizeAssetEntries(entries) {
  return Array.isArray(entries)
    ? entries.filter((entry) => entry?.id && entry?.dataUrl)
    : []
}

function saveLocalPortfolioImage(assetId, dataUrl) {
  return runTransaction('readwrite', (store) => {
    store.put({
      id: assetId,
      dataUrl,
      savedAt: new Date().toISOString(),
    })
  })
}

function loadLocalPortfolioImages(assetIds) {
  const ids = sanitizeAssetIds(assetIds)

  if (!ids.length) {
    return Promise.resolve({})
  }

  return openDatabase().then(
    (database) =>
      new Promise((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, 'readonly')
        const store = transaction.objectStore(STORE_NAME)
        const results = {}
        let remaining = ids.length

        ids.forEach((assetId) => {
          const request = store.get(assetId)

          request.onsuccess = () => {
            if (request.result?.dataUrl) {
              results[assetId] = request.result.dataUrl
            }

            remaining -= 1

            if (remaining === 0) {
              database.close()
              resolve(results)
            }
          }

          request.onerror = () => {
            database.close()
            reject(request.error || new Error('Could not load portfolio image.'))
          }
        })
      }),
  )
}

function deleteLocalPortfolioImages(assetIds) {
  const ids = sanitizeAssetIds(assetIds)

  if (!ids.length) {
    return Promise.resolve()
  }

  return runTransaction('readwrite', (store) => {
    ids.forEach((assetId) => {
      store.delete(assetId)
    })
  })
}

async function upsertRemotePortfolioImages(entries, ownerUserId) {
  if (!supabase || !ownerUserId) {
    return
  }

  const assetEntries = sanitizeAssetEntries(entries)

  if (!assetEntries.length) {
    return
  }

  const { error } = await supabase
    .from(TABLE_NAME)
    .upsert(
      assetEntries.map((entry) => ({
        id: entry.id,
        owner_user_id: ownerUserId,
        data_url: entry.dataUrl,
      })),
      { onConflict: 'id' },
    )

  if (error) {
    throw error
  }
}

async function loadRemotePortfolioImages(assetIds) {
  const ids = sanitizeAssetIds(assetIds)

  if (!supabase || !ids.length) {
    return {}
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('id, data_url')
    .in('id', ids)

  if (error) {
    throw error
  }

  return (data || []).reduce((results, row) => {
    if (row?.id && row?.data_url) {
      results[row.id] = row.data_url
    }

    return results
  }, {})
}

async function deleteRemotePortfolioImages(assetIds, ownerUserId) {
  const ids = sanitizeAssetIds(assetIds)

  if (!supabase || !ownerUserId || !ids.length) {
    return
  }

  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('owner_user_id', ownerUserId)
    .in('id', ids)

  if (error) {
    throw error
  }
}

export async function savePortfolioImage(dataUrl, ownerUserId) {
  const assetId = `portfolio-asset-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

  await Promise.all([
    saveLocalPortfolioImage(assetId, dataUrl).catch(() => null),
    upsertRemotePortfolioImages([{ id: assetId, dataUrl }], ownerUserId),
  ])

  return assetId
}

export async function loadPortfolioImages(assetIds) {
  const ids = sanitizeAssetIds(assetIds)

  if (!ids.length) {
    return {}
  }

  const remoteResults = await loadRemotePortfolioImages(ids).catch(() => ({}))
  const missingIds = ids.filter((assetId) => !remoteResults[assetId])

  if (!missingIds.length) {
    return remoteResults
  }

  const localResults = await loadLocalPortfolioImages(missingIds).catch(() => ({}))
  return {
    ...remoteResults,
    ...localResults,
  }
}

export async function deletePortfolioImages(assetIds, ownerUserId) {
  const ids = sanitizeAssetIds(assetIds)

  if (!ids.length) {
    return
  }

  await Promise.allSettled([
    deleteLocalPortfolioImages(ids),
    deleteRemotePortfolioImages(ids, ownerUserId),
  ])
}

export async function repairPortfolioImages(assetIds, ownerUserId) {
  const ids = sanitizeAssetIds(assetIds)

  if (!ids.length) {
    return {}
  }

  const remoteResults = await loadRemotePortfolioImages(ids).catch(() => ({}))
  const missingIds = ids.filter((assetId) => !remoteResults[assetId])

  if (!missingIds.length) {
    return remoteResults
  }

  const localResults = await loadLocalPortfolioImages(missingIds).catch(() => ({}))
  const localEntries = Object.entries(localResults).map(([id, dataUrl]) => ({ id, dataUrl }))

  if (localEntries.length && ownerUserId) {
    await upsertRemotePortfolioImages(localEntries, ownerUserId).catch(() => null)
  }

  return {
    ...remoteResults,
    ...localResults,
  }
}
