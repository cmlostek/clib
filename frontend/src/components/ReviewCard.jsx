import { useNavigate } from 'react-router-dom'
import StarRating from './StarRating'

export default function ReviewCard({ review }) {
  const navigate = useNavigate()
  const book = review.books

  return (
    <div className="card review-card" onClick={() => navigate(`/reviews/${review.id}`)}>
      {book?.cover_image_url ? (
        <img
          className="review-card-cover"
          src={book.cover_image_url}
          alt={book.title}
          loading="lazy"
        />
      ) : (
        <div className="review-card-cover-placeholder">◈</div>
      )}

      <div className="review-card-content">
        <div>
          <div className="review-card-book-title">{book?.title}</div>
          <div className="review-card-author">{book?.author}</div>
        </div>

        <div className="review-card-meta">
          <StarRating value={review.rating} />
          <span className="review-card-date">
            {new Date(review.published_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </span>
          {review.spoiler_flag && (
            <span className="badge" style={{
              background: 'rgba(255,0,144,0.1)',
              color: 'var(--accent-magenta)',
              border: '1px solid rgba(255,0,144,0.3)',
            }}>
              Spoilers
            </span>
          )}
        </div>

        {book?.genres?.length > 0 && (
          <div className="book-card-genres">
            {book.genres.slice(0, 3).map(g => (
              <span key={g} className="badge badge-genre">{g}</span>
            ))}
          </div>
        )}

        {review.synopsis && (
          <p className="review-card-synopsis">{review.synopsis}</p>
        )}
      </div>
    </div>
  )
}
