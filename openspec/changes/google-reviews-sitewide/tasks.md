# Tasks

## 1. Shared components

- [x] 1.1 Extract a reusable `TrustBadge` (avg rating + total count + "on Google") from the landing testimonials logic
- [x] 1.2 Extract a reusable `ReviewsList` component built on `useReviews` (+ shared `ReviewCard`, reused by the landing)
- [x] 1.3 Centralize aggregate-rating computation (`getReviewStats`) + keep the landing's LocalBusiness `AggregateRating` as the single JSON-LD owner

## 2. Data layer (optional) — DEFERRED

- [ ] 2.1 Extend `google-reviews` to expose total review count / aggregate and allow a higher cap — DEFERRED: Google Places Details returns at most ~5 reviews, so raising the cap yields nothing now; revisit if the source changes
- [ ] 2.2 Confirm `fetchReviews`/`useReviews` consume the extended shape without breaking the landing — N/A while 2.1 is deferred (shape unchanged)

## 3. Placements

- [x] 3.1 Add `TrustBadge` to the booking page (compact, under the subtitle)
- [x] 3.2 Add `ReviewsList` showcase to the booking page (below the form)
- [x] 3.3 Add `TrustBadge` to the footer (dark variant) site-wide
- [x] 3.4 Ensure a clear "Leave us a review" CTA points to the Google review link (ReviewsList + TrustBadge links; footer already had one)
- [ ] 3.5 (Optional) dedicated reviews section/page — DEFERRED (not required for the win; can be added later without spec change)

## 4. SEO / structured data

- [x] 4.1 Ensure exactly one source emits `AggregateRating` (landing LocalBusiness); new placements are display-only, no rating schema
- [x] 4.2 Keep all route `meta()`/SSR behavior intact (no route `meta()` touched)

## 5. Verification

- [ ] 5.1 Booking page shows badge + real reviews when data is available — PENDING PROD: the `google-reviews` Edge Function CORS-blocks localhost, so reviews only populate on the deployed site; verify after deploy
- [x] 5.2 No-data / error path renders nothing (no broken/empty UI) on every placement — verified: prod build prerendered landing + footer with empty reviews (TrustBadge/testimonials returned null) and succeeded
- [x] 5.3 Only genuine high-rated Google reviews are shown (no placeholders) — verified by code: all placements read real `useReviews` data only; no invented testimonials
- [ ] 5.4 Validate structured data (one consistent AggregateRating) with a rich-results check — single source ensured in code (landing LocalBusiness only); run live rich-results check after deploy

Notes: `pnpm --filter @surf-app/web build` ✓ (SSR-prerendered landing + footer with the new components) and `type-check` ✓ (0 errors). Local dev server (`react-router dev`) currently 500s on ALL routes with a Vite SSR `module is not defined` error in `entry.server.tsx` — pre-existing environment issue unrelated to this change; live visual check deferred to deploy.
