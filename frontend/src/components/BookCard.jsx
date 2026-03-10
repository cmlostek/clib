import { useNavigate } from 'react-router-dom'
import StarRating from './StarRating'

export default function BookCard({ book }) {
  const navigate = useNavigate()
  const rating = book.reviews?.[0]?.rating ?? null

  return (
    <div className="card book-card" onClick={() => navigate(`/books/${book.id}`)}>
      {book.cover_image_url ? (
        <img
          className="book-card-cover"
          src={book.cover_image_url}
          alt={book.title}
          loading="lazy"
        />
      ) : (
        <div className="book-card-cover-placeholder">
          <span style={{ fontSize: '2rem', opacity: 0.25 }}>◈</span>
          <span className="placeholder-title">{book.title}</span>
        </div>
      )}

      <div className="book-card-body">
        <div className="book-card-title">{book.title}</div>
        <div className="book-card-author">{book.author}</div>

        <div className="book-card-meta">
          <span className={`badge badge-status-${book.status}`}>{book.status}</span>
          {rating && <StarRating value={rating} />}
        </div>

        {book.category && (
          <div>
            <span className="badge badge-category">{book.category}</span>
          </div>
        )}

        {book.genres?.length > 0 && (
          <div className="book-card-genres">
            {book.genres.slice(0, 2).map(g => (
              <span key={g} className="badge badge-genre">{g}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
