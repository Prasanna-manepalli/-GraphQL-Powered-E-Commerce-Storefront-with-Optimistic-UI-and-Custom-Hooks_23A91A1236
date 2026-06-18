# ADR: Frontend Caching Strategy

## Status

Accepted

## Context

The frontend uses a lightweight custom GraphQL client instead of a full client cache. The application still benefits from caching because product listing, search results, and product detail lookups are read-heavy.

## Decision

Use a small in-memory query cache keyed by the serialized GraphQL query and variables.

- Query responses are cached for a short time window.
- Mutations clear the cache to avoid stale UI after cart changes.
- Search requests are debounced first, then cached if the same term is queried again.

## Trade-offs

### Benefits

- Very small implementation surface area.
- Easy to understand and debug.
- Good enough for a single-page storefront.
- Avoids repeated network requests for identical reads.

### Downsides

- No normalized cache.
- No fine-grained entity invalidation.
- Cache entries are not persisted across refreshes.
- Mutation-driven invalidation is coarse and clears more data than strictly necessary.

## Why this approach

This project is meant to demonstrate first-principles thinking. A query-level cache gives useful performance improvements while keeping the implementation simple and transparent. In a larger app, a normalized cache or server-state library would be a better fit.
