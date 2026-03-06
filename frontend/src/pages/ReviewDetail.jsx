import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import StarRating from '../components/StarRating'

export default function ReviewDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [review, setReview] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase
        .from('reviews')
        .select('*, books(*)')
        .eq('id', id)
        .single()
      setReview(data)
      setLoading(false)
    }
    fetch()
  }, [id])

  async function handleDelete() {
    if (!confirm('Delete this review? This cannot be undone.')) return
    await supabase.from('reviews').delete().eq('id', id)
    navigate('/reviews')
  }

  if (loading) return <div className="loading">LOADING...</div>

  if (!review) {
    return (
      <main className="page">
        <div className="container">
          <p style={{ color: 'var(--text-muted)' }}>Review not found.</p>
        </div>
      </main>
    )
  }

  const book = review.books

  return (
    <main className="page">
      <div className="container">
        <button className="btn btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '2rem' }}>
          ← Back
        </button>

        <div className="review-detail-grid">
          {/* Main content */}
          <div>
            <h1 style={{ fontSize: '1.8rem', color: 'var(--accent-cyan)', textShadow: 'var(--glow-cyan)', marginBottom: '0.4rem' }}>
              {book?.title}
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '1rem' }}>
              by {book?.author}
            </p>

            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
              <StarRating value={review.rating} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {new Date(review.published_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>

            {review.spoiler_flag && (
              <div className="spoiler-warning">⚠ This review contains spoilers</div>
            )}

            {review.synopsis && (
              <div className="synopsis-block">
                <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>{review.synopsis}</p>
              </div>
            )}

            {review.body && (
              <>
                <div className="section-line" />
                <div className="review-body">
                  <ReactMarkdown>{review.body}</ReactMarkdown>
                </div>
              </>
            )}

            {user && (
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '3rem' }}>
                <Link to={`/admin/reviews/${review.id}/edit`} className="btn">Edit Review</Link>
                <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="review-detail-sidebar">
            {book?.cover_image_url ? (
              <img
                src={book.cover_image_url}
                alt={book.title}
                style={{
                  width: '100%',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-color)',
                  marginBottom: '1rem',
                }}
              />
            ) : (
              <div
                style={{
                  aspectRatio: '2 / 3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-lg)',
                  marginBottom: '1rem',
                  fontSize: '2.5rem',
                  color: 'var(--text-muted)',
                }}
              >
                ◈
              </div>
            )}

            {book?.genres?.length > 0 && (
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {book.genres.map(g => (
                  <span key={g} className="badge badge-genre">{g}</span>
                ))}
              </div>
            )}

            <Link
              to={`/books/${book?.id}`}
              className="btn"
              style={{ width: '100%', marginBottom: '0.5rem' }}
            >
              View Book
            </Link>

            {book?.purchase_link && (
              <a
                href={book.purchase_link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                Purchase
              </a>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
