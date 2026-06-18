# GraphQL-Powered E-Commerce Storefront

A responsive e-commerce storefront built with a custom GraphQL client, optimistic UI updates, debounced search, cursor-based pagination, and a DataLoader-like batching pattern.

## Architecture

- **frontend/**: React + Vite application
- **api/**: GraphQL Yoga server wrapping the FakeStore API with an in-memory cart store
- **docker-compose.yml**: Orchestrates both services with health checks and startup ordering
- **docs/adr-caching-strategy.md**: Frontend caching strategy decision record

## Features

- Cursor-based product pagination with `products(first, after)`
- Debounced product search with a 300ms pause
- Optimistic cart updates with rollback on failure
- DataLoader-style request batching with `productsByIds(ids)`
- GraphQL schema introspection support
- Custom query client without Apollo, Relay, or react-query

## Run with Docker

1. Ensure Docker and Docker Compose are installed.
2. From the project root, run:
   - `docker-compose up --build`
3. Open the app in the browser:
   - Frontend: http://localhost:5174
   - GraphQL API: http://localhost:4000/graphql

## Environment Variables

The repository includes `.env.example` for all required environment variables. A matching `.env` file is also included for convenience so the stack can run immediately.

## Manual verification

- Load more products using the pagination button.
- Type in the search input and confirm requests are debounced.
- Add product `1` to see an optimistic cart update.
- Add product `999` to observe rollback and error notification.
- Call `window.triggerBatchFetch()` in the browser console to see batched product detail requests.

## Notes

The backend tries to fetch the live FakeStore API, but it also includes a local fallback catalog so the project remains runnable even if the public API is unavailable.
