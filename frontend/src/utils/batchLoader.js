import { graphqlRequest } from './graphql.js'

class BatchLoader {
  constructor(batchFn) {
    this.batchFn = batchFn
    this.queue = []
    this.scheduled = false
  }

  load(key) {
    console.log('[BatchLoader] load', key)

    return new Promise((resolve, reject) => {
      this.queue.push({ key, resolve, reject })

      if (!this.scheduled) {
        this.scheduled = true
        setTimeout(() => {
          this.flush()
        }, 0)
      }
    })
  }

  async flush() {
    const queued = this.queue
    this.queue = []
    this.scheduled = false

    const uniqueKeys = [...new Set(queued.map((entry) => String(entry.key)))]

    try {
      console.log('[BatchLoader] batch', uniqueKeys)
      const results = await this.batchFn(uniqueKeys)
      const resultMap = new Map(results.map((item) => [String(item.id), item]))

      queued.forEach(({ key, resolve }) => {
        resolve(resultMap.get(String(key)) || null)
      })
    } catch (error) {
      queued.forEach(({ reject }) => reject(error))
    }
  }
}

const productDetailsLoader = new BatchLoader(async (ids) => {
  const data = await graphqlRequest(
    /* GraphQL */ `
      query ProductDetails($ids: [ID!]!) {
        productsByIds(ids: $ids) {
          id
          title
          price
          category
          image
        }
      }
    `,
    { ids },
    { cache: false },
  )

  return data.productsByIds
})

export function triggerBatchFetch() {
  return Promise.all([productDetailsLoader.load('1'), productDetailsLoader.load('2'), productDetailsLoader.load('3')])
}
