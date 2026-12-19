# Design

## Context

See proposal.md — Why. Google reviews already flow through `google-reviews` (Edge Function proxying Google Places, filtering rating ≥ 4, max ~10, 24h cache) → `fetchReviews`/`useReviews`. They render today only in `LandingPage.tsx`'s `TestimonialsSection`, which also builds an `AggregateRating` from the loaded reviews. No DB or new data source is involved.

## Goals / Non-Goals

**Goals**
- Reuse the existing fetch layer to show reviews + aggregate rating on high-intent pages (booking first).
- One consistent rating source for structured data.
- Fail silent: no reviews → no broken UI.

**Non-Goals**
- Changing the Google data source/auth or the landing testimonials' core look.
- Any DB change or new secret.

## Decisions

- **Reusable components over per-page copies.** Extract a `TrustBadge` and a `ReviewsList` from the existing testimonials logic so booking page, footer, and a possible reviews page share one implementation. Rationale: avoid divergence and duplicated schema.
- **Single aggregate-rating source.** Centralize the aggregate computation (and the `AggregateRating` JSON-LD) so only one page/component owns the rating schema; other placements show the badge visually without emitting a second, possibly different, rating block. Rationale: avoid conflicting structured data that can confuse Google.
- **Raise the review cap thoughtfully.** Optionally increase the function's returned count (e.g. up to the Places API max) while keeping the rating filter and cache. Rationale: more social proof without extra cost.
- **Graceful absence.** All placements treat "no data / error" as "render nothing," matching the landing's current `return null` behavior.

## Risks / Trade-offs

- **Duplicate/conflicting rating schema across pages** → designate one owner for `AggregateRating`; others are presentational only.
- **Places API limits** → keep the 24h cache; don't fetch per-component (reuse the shared query key).
- **Layout noise on the booking page** → keep the badge compact and the showcase secondary so it doesn't distract from the form.

## Migration Plan

1. Extract shared `TrustBadge` / `ReviewsList` from existing testimonials logic (no behavior change to landing).
2. Optionally extend `google-reviews` to expose total count / higher cap.
3. Place badge + showcase on the booking page; badge in footer/nav.
4. Consolidate `AggregateRating` to a single source.
- **Rollback:** remove the new placements; landing testimonials keep working unchanged.

## Open Questions

- Dedicated `/reviews` page now or later? (Not required for the win; can be added without changing these specs.)
