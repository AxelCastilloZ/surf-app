import { ExternalLink } from 'lucide-react'
import { useReviews } from '../hooks/useReviews'
import { GOOGLE_REVIEW_URL } from '../api/reviews'
import ReviewCard from './ReviewCard'

type Lang = 'es' | 'en'

/**
 * Reusable showcase of real Google reviews (responsive grid) with a
 * leave-a-review CTA. Reuses the shared ReviewCard and the useReviews hook.
 * DISPLAY ONLY — emits no rating structured data. Renders nothing when there
 * are no reviews so it can be dropped onto any page safely.
 */
export default function ReviewsList({
  lang,
  title,
  max = 6,
}: {
  lang: Lang
  title?: string
  max?: number
}) {
  const { reviews, isLoading } = useReviews()

  if (isLoading || reviews.length === 0) return null

  const leaveReview = lang === 'es' ? 'Déjanos tu reseña' : 'Leave us a review'
  const shown = reviews.slice(0, max)

  return (
    <section className="w-full">
      {title && (
        <h2 className="font-display text-center text-2xl font-bold text-slate-900 sm:text-3xl">
          {title}
        </h2>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((review) => (
          <ReviewCard key={`${review.author_name}-${review.time}`} review={review} />
        ))}
      </div>

      <div className="mt-8 text-center">
        <a
          href={GOOGLE_REVIEW_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 shadow-sm transition-all hover:border-ocean-300 hover:shadow-md"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32l3.57 2.77c2.08-1.92 3.27-4.74 3.27-8.1z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          {leaveReview}
          <ExternalLink size={14} className="text-slate-400" />
        </a>
      </div>
    </section>
  )
}
