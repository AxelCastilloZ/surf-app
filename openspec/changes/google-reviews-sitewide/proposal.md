# Proposal

## Why

The business now has a solid base of 5-star Google reviews, and the data layer to show them already exists (the `google-reviews` Edge Function + `useReviews` hook), but they currently surface in just one place — the landing page testimonials. High-intent pages where trust matters most (the booking form, instructor profiles) show no social proof. Surfacing real reviews and the aggregate rating site-wide is a low-cost, high-impact conversion and SEO win.

## What Changes

- Add a compact, reusable **trust badge** (aggregate star rating + total review count + "on Google") that can appear on high-intent pages — notably the **booking page** and the site **footer/nav** area.
- Add a **reviews showcase** on the **booking page** (and optionally a dedicated reviews section/page) that renders real Google reviews, reusing the existing fetch layer.
- Allow showing **more than the current cap** of reviews where appropriate, still filtered to high ratings.
- Keep a clear **"Leave us a review"** call-to-action tied to the existing Google review link.
- Ensure the aggregate-rating **structured data** is present where reviews are shown, without duplicating conflicting rating schema across pages.

Out of scope (sibling changes): instructor self-service, PayPal. Not changing the Google data source or the landing testimonials' core behavior (only reusing/extending it).

## Capabilities

### New Capabilities
- `review-showcase`: Displaying real Google reviews and the aggregate rating across the site (trust badge, review lists, leave-a-review CTA) and the associated rating structured data.

### Modified Capabilities
<!-- None in OpenSpec specs: the existing landing testimonials have no spec file. This change introduces reusable display behavior; landing stays as-is. -->

## Impact

- **Web app:** new reusable components (trust badge, reviews list) built on the existing `useReviews`/`fetchReviews`; placed on the booking page and footer/nav; optional dedicated section/page. SSR meta rules unchanged.
- **Edge Function (`google-reviews`):** possibly raise the returned review cap and expose the total count/aggregate; keep the rating>=4 filter and 24h cache.
- **Structured data:** ensure a single, non-conflicting `AggregateRating` source so pages don't emit contradictory rating schema.
- **No new secrets, no DB changes.**
