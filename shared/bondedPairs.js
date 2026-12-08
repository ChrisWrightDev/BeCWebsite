export const BONDED_PAIR_VIDEO_BUCKET = 'bonded-pair-videos'

export const BONDED_PAIR_STATUS = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  SOLD: 'sold',
}

export function bondedPairStoragePublicUrl(path, supabaseUrl) {
  if (!path || typeof path !== 'string') return null
  const cleanUrl = String(supabaseUrl || '').replace(/\/$/, '')
  if (!cleanUrl) return null
  const cleanPath = path.trim().replace(/^\//, '')
  if (!cleanPath) return null
  return `${cleanUrl}/storage/v1/object/public/${BONDED_PAIR_VIDEO_BUCKET}/${cleanPath}`
}

export const PUBLIC_BONDED_PAIR_LIMIT = 9

export function isShopVisibleBondedPair(pair) {
  return pair?.status === BONDED_PAIR_STATUS.AVAILABLE || pair?.status === BONDED_PAIR_STATUS.RESERVED
}

export function isPublicBondedPair(pair) {
  return isShopVisibleBondedPair(pair) || pair?.status === BONDED_PAIR_STATUS.SOLD
}

function soldRecency(pair) {
  const time = Date.parse(pair?.updated_at || pair?.created_at || '')
  return Number.isFinite(time) ? time : 0
}

// Every available or reserved pair stays on the page. Recently sold pairs
// fill empty spots only when that list is shorter than the public limit.
export function selectPublicBondedPairs(pairs, limit = PUBLIC_BONDED_PAIR_LIMIT) {
  const listed = []
  const sold = []

  for (const pair of pairs || []) {
    if (pair?.status === BONDED_PAIR_STATUS.SOLD) sold.push(pair)
    else if (isShopVisibleBondedPair(pair)) listed.push(pair)
  }

  const cap = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : PUBLIC_BONDED_PAIR_LIMIT
  if (listed.length >= cap) return listed

  const recentSold = [...sold].sort((a, b) => {
    const delta = soldRecency(b) - soldRecency(a)
    return delta || 0
  })
  return [...listed, ...recentSold.slice(0, cap - listed.length)]
}

export function enrichBondedPair(row, supabaseUrl) {
  const videoUrl = bondedPairStoragePublicUrl(row?.video_path, supabaseUrl)
  const posterFromVideo = bondedPairStoragePublicUrl(row?.video_poster_path, supabaseUrl)

  return {
    ...row,
    type: 'bonded_pair',
    video_url: videoUrl,
    video_poster_url: posterFromVideo || row?.image_url || null,
    in_stock: row?.status === BONDED_PAIR_STATUS.AVAILABLE,
  }
}
