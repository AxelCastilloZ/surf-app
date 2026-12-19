import { supabase } from '../../lib/supabase'

export interface GoogleReview {
  author_name: string
  rating: number
  text: string
  time: number
  profile_photo_url?: string
  relative_time_description: string
}

/** Canonical "leave a Google review" link for Surfers Lab CR. */
export const GOOGLE_REVIEW_URL =
  'https://search.google.com/local/writereview?placeid=ChIJ-VT2s-VVno8R-5RMA8j1qdI'

export interface ReviewStats {
  /** Average rating rounded to one decimal (e.g. 5 or 4.8). */
  average: number
  count: number
}

/**
 * Single source for the aggregate rating shown across the site.
 * Returns null when there are no reviews so callers can render nothing.
 * NOTE: this is for DISPLAY only — the canonical AggregateRating structured
 * data is emitted once, by the landing page's LocalBusiness schema.
 */
export function getReviewStats(reviews: GoogleReview[]): ReviewStats | null {
  if (!reviews.length) return null
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0)
  return {
    average: Math.round((sum / reviews.length) * 10) / 10,
    count: reviews.length,
  }
}

export async function fetchReviews(): Promise<GoogleReview[]> {
  const { data, error } = await supabase.functions.invoke('google-reviews')

  if (error) {
    console.warn('Google reviews Edge Function not available yet:', error.message)
    return []
  }

  const reviews = data as GoogleReview[] | null
  return Array.isArray(reviews) ? reviews : []
}
