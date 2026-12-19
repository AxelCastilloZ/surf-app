# Spec Delta

## Purpose

Surfaces real Google reviews and the aggregate rating as social proof across the site — a reusable trust badge, review lists, and a leave-a-review prompt — on the pages where they most help conversion.

## ADDED Requirements

### Requirement: Trust badge shows aggregate rating
The system SHALL provide a compact trust badge showing the aggregate star rating, the total review count, and that the source is Google, usable on high-intent pages including the booking page.

#### Scenario: Badge on the booking page
- **WHEN** a visitor opens the booking page and review data is available
- **THEN** a badge shows the average rating, total review count, and that reviews are from Google

#### Scenario: No review data
- **WHEN** review data cannot be loaded
- **THEN** the badge is omitted and the page renders normally without an error or empty placeholder

### Requirement: Reviews are shown on high-intent pages
The system SHALL display real Google reviews (filtered to high ratings) in a showcase on the booking page, reusing the existing review source.

#### Scenario: Reviews render on the booking page
- **WHEN** a visitor opens the booking page and reviews are available
- **THEN** real Google reviews appear with reviewer name, rating, and text

#### Scenario: Only genuine high-rated reviews
- **WHEN** reviews are displayed anywhere on the site
- **THEN** only real Google reviews meeting the rating threshold are shown — never invented or placeholder testimonials

### Requirement: Leave-a-review call to action
The system SHALL present a clear "Leave us a review" action linking to the business's Google review page.

#### Scenario: Visitor clicks leave a review
- **WHEN** a visitor activates the leave-a-review action
- **THEN** they are taken to the business's Google review page

### Requirement: Single source of rating structured data
Where the aggregate rating is rendered, the system SHALL emit `AggregateRating` structured data from a single, consistent source and MUST NOT emit conflicting rating values across pages.

#### Scenario: Rating schema is consistent
- **WHEN** more than one page exposes the aggregate rating
- **THEN** the rating value and count are consistent and not duplicated into conflicting schema blocks
