const FALLBACK_PRODUCTS = [
  {
    id: 999,
    title: 'Limited Edition Demo Sneaker',
    price: 149.99,
    description: 'A special showcase product used to exercise optimistic rollback.',
    category: 'footwear',
    image: 'https://picsum.photos/seed/sneaker999/400/400',
    rating: { rate: 4.9, count: 12 },
  },
  {
    id: 1,
    title: 'Classic Cotton T-Shirt',
    price: 19.99,
    description: 'Soft cotton everyday essential.',
    category: 'apparel',
    image: 'https://picsum.photos/seed/tshirt1/400/400',
    rating: { rate: 4.2, count: 98 },
  },
  {
    id: 2,
    title: 'Everyday Denim Jeans',
    price: 49.5,
    description: 'Comfort-fit denim jeans for daily wear.',
    category: 'apparel',
    image: 'https://picsum.photos/seed/jeans2/400/400',
    rating: { rate: 4.6, count: 75 },
  },
  {
    id: 3,
    title: 'Wireless Earbuds',
    price: 89.0,
    description: 'Compact audio companion with charging case.',
    category: 'electronics',
    image: 'https://picsum.photos/seed/earbuds3/400/400',
    rating: { rate: 4.4, count: 200 },
  },
  {
    id: 4,
    title: 'Smart Watch',
    price: 129.0,
    description: 'Track your activity, notifications, and more.',
    category: 'electronics',
    image: 'https://picsum.photos/seed/watch4/400/400',
    rating: { rate: 4.7, count: 154 },
  },
  {
    id: 5,
    title: 'Leather Wallet',
    price: 34.0,
    description: 'Minimal leather wallet with multiple slots.',
    category: 'accessories',
    image: 'https://picsum.photos/seed/wallet5/400/400',
    rating: { rate: 4.3, count: 57 },
  },
  {
    id: 6,
    title: 'Desk Lamp',
    price: 25.0,
    description: 'Warm LED lamp for productive workspaces.',
    category: 'home',
    image: 'https://picsum.photos/seed/lamp6/400/400',
    rating: { rate: 4.1, count: 43 },
  },
  {
    id: 7,
    title: 'Running Shoe',
    price: 74.99,
    description: 'Lightweight running shoe with breathable mesh.',
    category: 'footwear',
    image: 'https://picsum.photos/seed/shoe7/400/400',
    rating: { rate: 4.8, count: 190 },
  },
  {
    id: 8,
    title: 'Trail Shoe Pro',
    price: 99.99,
    description: 'Grip-focused trail shoe for mixed terrain.',
    category: 'footwear',
    image: 'https://picsum.photos/seed/shoe8/400/400',
    rating: { rate: 4.5, count: 86 },
  },
  {
    id: 9,
    title: 'Backpack',
    price: 58.0,
    description: 'Water-resistant backpack with laptop sleeve.',
    category: 'travel',
    image: 'https://picsum.photos/seed/backpack9/400/400',
    rating: { rate: 4.6, count: 61 },
  },
  {
    id: 10,
    title: 'Stainless Bottle',
    price: 22.0,
    description: 'Insulated bottle for hot or cold drinks.',
    category: 'home',
    image: 'https://picsum.photos/seed/bottle10/400/400',
    rating: { rate: 4.0, count: 34 },
  },
  {
    id: 11,
    title: 'Travel Cap',
    price: 18.0,
    description: 'Lightweight cap for outdoor adventures.',
    category: 'accessories',
    image: 'https://picsum.photos/seed/cap11/400/400',
    rating: { rate: 4.1, count: 29 },
  },
  {
    id: 12,
    title: 'Desk Organizer',
    price: 27.5,
    description: 'Keep cables, pens, and notes in one place.',
    category: 'home',
    image: 'https://picsum.photos/seed/organizer12/400/400',
    rating: { rate: 4.2, count: 18 },
  },
]

let catalogPromise

function normalizeProduct(product) {
  return {
    id: String(product.id),
    title: product.title,
    price: Number(product.price),
    description: product.description,
    category: product.category,
    image: product.image,
    rating: product.rating
      ? {
          rate: Number(product.rating.rate),
          count: Number(product.rating.count),
        }
      : null,
  }
}

async function fetchFakeStoreProducts() {
  const baseUrl = process.env.FAKESTORE_API_BASE_URL || 'https://fakestoreapi.com'
  const response = await fetch(`${baseUrl}/products`)

  if (!response.ok) {
    throw new Error(`FakeStore API returned ${response.status}`)
  }

  const products = await response.json()
  return products.map(normalizeProduct)
}

export async function loadCatalog() {
  if (!catalogPromise) {
    catalogPromise = fetchFakeStoreProducts().catch(() => FALLBACK_PRODUCTS.map(normalizeProduct))
  }

  return catalogPromise
}

export function encodeCursor(index) {
  return Buffer.from(`product:${index}`).toString('base64')
}

export function decodeCursor(cursor) {
  if (!cursor) {
    return -1
  }

  try {
    const decoded = Buffer.from(cursor, 'base64').toString('utf8')
    const [prefix, index] = decoded.split(':')
    if (prefix !== 'product') {
      return -1
    }

    const parsed = Number.parseInt(index, 10)
    return Number.isNaN(parsed) ? -1 : parsed
  } catch {
    return -1
  }
}

export function getProductMap(products) {
  return new Map(products.map((product) => [String(product.id), product]))
}
