import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import ReviewCard from '../components/ReviewCard'

const PAGE_SIZE = 10

export default function ReviewFeed() {
  const { user } = useAuth()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)

  useEffect(() => {
    load(0)
  }, [])

  async function load(pageNum) {
    setLoading(true)
    const { data } = await supabase
      .from('reviews')
      .select('*, books(id, title, author, cover_image_url, genres)')
      .order('published_at', { ascending: false })
      .range(pageNum * PAGE_SIZE, (pageNum + 1) * PAGE_SIZE - 1)

    const results = data || []

    if (pageNum === 0) {
      setReviews(results)
    } else {
      setReviews(prev => [...prev, ...results])
    }

    setHasMore(results.length === PAGE_SIZE)
    setPage(pageNum)
    setLoading(false)
  }

  return (
    <main className="page">
      <div className="container">
        <div
          className="page-header"
          style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}
        >
          <div>
            <h1>REVIEWS</h1>
            <p>Thoughts, ratings, and notes on books read</p>
          </div>
          {user && (
            <Link to="/admin/reviews/new" className="btn btn-primary">+ Write Review</Link>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {reviews.map(review => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>

        {loading && <div className="loading">LOADING...</div>}

        {!loading && reviews.length === 0 && (
          <div className="empty-state">
            <h3>No reviews yet</h3>
            <p>Reviews will appear here once written.</p>
          </div>
        )}

        {!loading && hasMore && (
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <button className="btn btn-primary" onClick={() => load(page + 1)}>
              Load More
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
