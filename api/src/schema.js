import { GraphQLError } from 'graphql'
import { decodeCursor, encodeCursor, getProductMap, loadCatalog } from './data.js'

const failProductId = String(process.env.CART_FAIL_PRODUCT_ID || '999')
let cartItemSequence = 1
const cartState = {
  id: 'cart-1',
  items: [],
}

function computeCartTotals(items) {
  return items.reduce(
    (accumulator, item) => {
      accumulator.totalItems += item.quantity
      accumulator.totalPrice += item.quantity * item.product.price
      return accumulator
    },
    { totalItems: 0, totalPrice: 0 },
  )
}

function serializeCart() {
  const { totalItems, totalPrice } = computeCartTotals(cartState.items)
  return {
    id: cartState.id,
    items: cartState.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      product: item.product,
    })),
    totalItems,
    totalPrice: Number(totalPrice.toFixed(2)),
  }
}

async function getCatalog() {
  return loadCatalog()
}

function filterProducts(products, query) {
  const term = query.trim().toLowerCase()
  if (!term) {
    return []
  }

  return products.filter((product) => {
    return [product.title, product.description, product.category]
      .filter(Boolean)
      .some((field) => field.toLowerCase().includes(term))
  })
}

function resolveProductsByIds(products, ids) {
  const productMap = getProductMap(products)
  return ids.map((id) => productMap.get(String(id))).filter(Boolean)
}

function buildCategories(products, names) {
  const grouped = new Map()

  for (const product of products) {
    const current = grouped.get(product.category) || { count: 0, sample: product }
    grouped.set(product.category, {
      count: current.count + 1,
      sample: current.sample,
    })
  }

  return names
    .map((name) => {
      const entry = grouped.get(name)
      if (!entry) {
        return null
      }

      return {
        name,
        description: `Category for ${name}`,
        productCount: entry.count,
      }
    })
    .filter(Boolean)
}

export const typeDefs = /* GraphQL */ `
  type Rating {
    rate: Float!
    count: Int!
  }

  type Product {
    id: ID!
    title: String!
    price: Float!
    description: String
    category: String!
    image: String
    rating: Rating
  }

  type Category {
    name: String!
    description: String
    productCount: Int!
  }

  type CartItem {
    id: ID!
    quantity: Int!
    product: Product!
  }

  type Cart {
    id: ID!
    items: [CartItem!]!
    totalItems: Int!
    totalPrice: Float!
  }

  type ProductEdge {
    cursor: String!
    node: Product!
  }

  type PageInfo {
    endCursor: String
    hasNextPage: Boolean!
  }

  type ProductConnection {
    edges: [ProductEdge!]!
    pageInfo: PageInfo!
  }

  type Query {
    products(first: Int!, after: String): ProductConnection!
    productSearch(query: String!): [Product!]!
    productsByIds(ids: [ID!]!): [Product!]!
    categories(names: [String!]!): [Category!]!
    cart: Cart!
  }

  type Mutation {
    addToCart(productId: ID!): Cart!
    removeFromCart(itemId: ID!): Cart!
  }
`

export const resolvers = {
  Query: {
    products: async (_, { first, after }) => {
      const products = await getCatalog()
      const startIndex = decodeCursor(after) + 1
      const pageSize = Math.max(1, first)
      const page = products.slice(startIndex, startIndex + pageSize)

      return {
        edges: page.map((product, index) => {
          const absoluteIndex = startIndex + index
          return {
            cursor: encodeCursor(absoluteIndex),
            node: product,
          }
        }),
        pageInfo: {
          endCursor: page.length ? encodeCursor(startIndex + page.length - 1) : null,
          hasNextPage: startIndex + pageSize < products.length,
        },
      }
    },
    productSearch: async (_, { query }) => {
      const products = await getCatalog()
      return filterProducts(products, query)
    },
    productsByIds: async (_, { ids }) => {
      const products = await getCatalog()
      return resolveProductsByIds(products, ids)
    },
    categories: async (_, { names }) => {
      const products = await getCatalog()
      return buildCategories(products, names)
    },
    cart: () => serializeCart(),
  },
  Mutation: {
    addToCart: async (_, { productId }) => {
      if (String(productId) === failProductId) {
        throw new GraphQLError('Product not available')
      }

      const products = await getCatalog()
      const product = products.find((item) => String(item.id) === String(productId))

      if (!product) {
        throw new GraphQLError('Product not found')
      }

      const existingItem = cartState.items.find((item) => String(item.product.id) === String(productId))

      if (existingItem) {
        existingItem.quantity += 1
      } else {
        cartState.items.push({
          id: `cart-item-${cartItemSequence++}`,
          quantity: 1,
          product,
        })
      }

      return serializeCart()
    },
    removeFromCart: async (_, { itemId }) => {
      const beforeCount = cartState.items.length
      cartState.items = cartState.items.filter((item) => String(item.id) !== String(itemId))

      if (cartState.items.length === beforeCount) {
        throw new GraphQLError('Cart item not found')
      }

      return serializeCart()
    },
  },
}
