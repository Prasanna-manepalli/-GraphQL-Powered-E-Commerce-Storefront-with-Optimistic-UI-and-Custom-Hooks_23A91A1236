import 'dotenv/config.js'
import { createSchema, createYoga } from 'graphql-yoga'
import { createServer } from 'node:http'
import { resolvers, typeDefs } from './schema.js'

const port = Number(process.env.API_PORT || 4001)
const corsOrigin = process.env.API_ORIGIN || 'http://localhost:5174'

const yoga = createYoga({
  schema: createSchema({
    typeDefs,
    resolvers,
  }),
  graphqlEndpoint: '/graphql',
  cors: {
    origin: corsOrigin,
    credentials: true,
  },
})

const server = createServer(yoga)

server.listen(port, () => {
  console.log(`GraphQL API running on http://localhost:${port}/graphql`)
})
