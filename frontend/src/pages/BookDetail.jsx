import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import StarRating from '../components/StarRating'

export default function BookDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [book, setBook] = useState(null)
  const [review, setReview] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetch() {
      const [{ data: bookData }, { data: reviewData }] = await Promise.all([
        supabase.from('books').select('*').eq('id', id).single(),
        supabase.from('reviews').select('*').eq('book_id', id).maybeSingle(),
      ])
      setBook(bookData)
      setReview(reviewData)
      setLoading(false)
    }
    fetch()
  }, [id])

  async function handleDelete() {
    if (!confirm(`Delete "${book.title}"? This cannot be undone.`)) return
    await supabase.from('books').delete().eq('id', id)
    navigate('/')
  }

  if (loading) return <div className="loading">LOADING...</div>

  if (!book) {
    return (
      <main className="page">
        <div className="container">
          <p style={{ color: 'var(--text-muted)' }}>Book not found.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="page">
      <div className="container">
        <button className="btn btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '2rem' }}>
          ← Back
        </button>

        <div className="book-detail">
          <div>
            {book.cover_image_url ? (
              <img className="book-detail-cover" src={book.cover_image_url} alt={book.title} />
            ) : (
              <div className="book-detail-cover-placeholder">◈</div>
            )}
          </div>

          <div className="book-detail-info">
            <h1 className="book-detail-title">{book.title}</h1>
            <p className="book-detail-author">by {book.author}</p>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className={`badge badge-status-${book.status}`}>{book.status}</span>
              {book.genres?.map(g => (
                <span key={g} className="badge badge-genre">{g}</span>
              ))}
            </div>

            {review && <StarRating value={review.rating} />}

            {book.tags?.length > 0 && (
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {book.tags.map(t => (
                  <span key={t} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    #{t}
                  </span>
                ))}
              </div>
            )}

            {book.date_finished && (
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Finished {new Date(book.date_finished).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            )}

            {book.category && (
              <div>
                <span className="badge badge-category">{book.category}</span>
              </div>
            )}

            {book.reread_count > 0 && (
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--accent-green)' }}>
                Reread {book.reread_count}×
              </p>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
              {book.purchase_link && (
                <a
                  href={book.purchase_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Purchase
                </a>
              )}
              {review ? (
                <Link to={`/reviews/${review.id}`} className="btn">
                  Read Review
                </Link>
              ) : user ? (
                <Link to={`/admin/reviews/new?book=${book.id}`} className="btn btn-magenta">
                  Write Review
                </Link>
              ) : null}
              {user && (
                <>
                  <Link to={`/admin/books/${book.id}/edit`} className="btn">Edit</Link>
                  <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
