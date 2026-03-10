import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import StarRating from '../components/StarRating'

export default function Recommendations() {
  const navigate = useNavigate()
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('books')
      .select('*, reviews(rating)')
      .eq('is_recommended', true)
      .order('recommendation_order', { ascending: true, nullsFirst: false })
      .limit(5)
      .then(({ data }) => {
        setBooks(data || [])
        setLoading(false)
      })
  }, [])

  if (loading) return <div className="loading">LOADING...</div>

  return (
    <main className="page">
      <div className="container" style={{ maxWidth: '860px' }}>
        <div className="page-header">
          <h1>RECOMMENDATIONS</h1>
          <p>Personally curated picks — start here</p>
        </div>

        {books.length === 0 ? (
          <div className="empty-state">
            <h3>No recommendations yet</h3>
            <p>Check back soon.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {books.map((book, i) => {
              const rating = book.reviews?.[0]?.rating ?? null
              return (
                <div
                  key={book.id}
                  className="card rec-card"
                  onClick={() => navigate(`/books/${book.id}`)}
                >
                  <div className="rec-rank">#{i + 1}</div>

                  {book.cover_image_url ? (
                    <img className="rec-cover" src={book.cover_image_url} alt={book.title} loading="lazy" />
                  ) : (
                    <div className="rec-cover rec-cover-placeholder">◈</div>
                  )}

                  <div className="rec-info">
                    <div className="rec-title">{book.title}</div>
                    <div className="rec-author">by {book.author}</div>

                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center', marginTop: '0.4rem' }}>
                      <span className={`badge badge-status-${book.status}`}>{book.status}</span>
                      {book.category && <span className="badge badge-category">{book.category}</span>}
                      {book.genres?.slice(0, 2).map(g => (
                        <span key={g} className="badge badge-genre">{g}</span>
                      ))}
                    </div>

                    {rating && (
                      <div style={{ marginTop: '0.5rem' }}>
                        <StarRating value={rating} />
                      </div>
                    )}
                  </div>

                  <div className="rec-action">
                    <Link
                      to={`/books/${book.id}`}
                      className="btn btn-primary btn-sm"
                      onClick={e => e.stopPropagation()}
                    >
                      View
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
