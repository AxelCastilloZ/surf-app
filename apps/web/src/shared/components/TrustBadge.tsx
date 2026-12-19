import { Star } from 'lucide-react'
import { useReviews } from '../hooks/useReviews'
import { getReviewStats, GOOGLE_REVIEW_URL } from '../api/reviews'

type Lang = 'es' | 'en'
type Variant = 'light' | 'dark'

/**
 * Compact social-proof badge: average rating + review count + "on Google".
 * DISPLAY ONLY — it never emits AggregateRating structured data (the landing
 * page's LocalBusiness schema is the single source for that). Renders nothing
 * when review data is unavailable.
 */
export default function TrustBadge({
  lang,
  variant = 'light',
  className = '',
}: {
  lang: Lang
  variant?: Variant
  className?: string
}) {
  const { reviews } = useReviews()
  const stats = getReviewStats(reviews)

  if (!stats) return null

  const onGoogle = lang === 'es' ? 'en Google' : 'on Google'
  const reviewsWord =
    lang === 'es'
      ? `reseña${stats.count !== 1 ? 's' : ''}`
      : `review${stats.count !== 1 ? 's' : ''}`

  const isDark = variant === 'dark'
  const textClass = isDark ? 'text-slate-300' : 'text-slate-600'
  const strongClass = isDark ? 'text-white' : 'text-slate-900'

  return (
    <a
      href={GOOGLE_REVIEW_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 text-sm ${textClass} transition-opacity hover:opacity-80 ${className}`}
      aria-label={`${stats.average} ${lang === 'es' ? 'de' : 'out of'} 5 · ${stats.count} ${reviewsWord} ${onGoogle}`}
    >
      <span className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={15}
            className={
              star <= Math.round(stats.average)
                ? 'fill-sand-400 text-sand-400'
                : isDark
                  ? 'fill-slate-600 text-slate-600'
                  : 'fill-slate-200 text-slate-200'
            }
          />
        ))}
      </span>
      <span>
        <strong className={`font-semibold ${strongClass}`}>{stats.average}</strong>
        {' · '}
        {stats.count} {reviewsWord} {onGoogle}
      </span>
    </a>
  )
}
