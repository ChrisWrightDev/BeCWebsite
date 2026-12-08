import assert from 'node:assert/strict'
import { isLegacyBondedPairClownfish } from '../shared/bondedPairGuards.js'
import {
  bondedPairStoragePublicUrl,
  enrichBondedPair,
  isShopVisibleBondedPair,
  selectPublicBondedPairs,
} from '../shared/bondedPairs.js'

assert.equal(
  isLegacyBondedPairClownfish({ pattern: 'Bonded Pairs Available', name: 'Standard Ocellaris' }),
  true
)
assert.equal(
  isLegacyBondedPairClownfish({ pattern: 'Ocellaris', name: 'Mocha Ocellaris Bonded Pair A' }),
  true
)
assert.equal(
  isLegacyBondedPairClownfish({ pattern: 'Ocellaris', name: 'Standard Ocellaris' }),
  false
)

assert.equal(
  bondedPairStoragePublicUrl('tanks/pair-a.mp4', 'https://janwtypmneybfzeiauzt.supabase.co'),
  'https://janwtypmneybfzeiauzt.supabase.co/storage/v1/object/public/bonded-pair-videos/tanks/pair-a.mp4'
)
assert.equal(bondedPairStoragePublicUrl('', 'https://example.supabase.co'), null)

const available = enrichBondedPair(
  {
    id: '1',
    slug: 'mocha-pair',
    name: 'Mocha Pair',
    status: 'available',
    image_url: 'https://cdn.example/pair.jpg',
    video_path: 'clips/mocha.mp4',
    video_poster_path: 'posters/mocha.jpg',
    price_cents: 4800,
  },
  'https://janwtypmneybfzeiauzt.supabase.co'
)

assert.equal(available.type, 'bonded_pair')
assert.equal(available.in_stock, true)
assert.equal(
  available.video_url,
  'https://janwtypmneybfzeiauzt.supabase.co/storage/v1/object/public/bonded-pair-videos/clips/mocha.mp4'
)
assert.equal(
  available.video_poster_url,
  'https://janwtypmneybfzeiauzt.supabase.co/storage/v1/object/public/bonded-pair-videos/posters/mocha.jpg'
)
assert.equal(isShopVisibleBondedPair({ status: 'available' }), true)
assert.equal(isShopVisibleBondedPair({ status: 'reserved' }), true)
assert.equal(isShopVisibleBondedPair({ status: 'sold' }), false)

const listing = [
  ...Array.from({ length: 4 }, (_, index) => ({ id: `available-${index}`, status: 'available' })),
  { id: 'reserved-1', status: 'reserved' },
  ...Array.from({ length: 8 }, (_, index) => ({
    id: `sold-${index}`,
    status: 'sold',
    updated_at: `2026-01-${String(index + 1).padStart(2, '0')}T00:00:00.000Z`,
  })),
  { id: 'hidden', status: 'archived' },
]
const publicPairs = selectPublicBondedPairs(listing)
assert.equal(publicPairs.length, 9)
assert.deepEqual(
  publicPairs.map((pair) => pair.id),
  ['available-0', 'available-1', 'available-2', 'available-3', 'reserved-1', 'sold-7', 'sold-6', 'sold-5', 'sold-4']
)
const allAvailable = selectPublicBondedPairs([
  ...Array.from({ length: 10 }, (_, index) => ({ id: `a-${index}`, status: 'available' })),
  { id: 'sold-x', status: 'sold', updated_at: '2026-12-01T00:00:00.000Z' },
])
assert.equal(allAvailable.length, 10)
assert.deepEqual(allAvailable.map((pair) => pair.id), Array.from({ length: 10 }, (_, index) => `a-${index}`))

console.log('bonded pair helpers passed')
