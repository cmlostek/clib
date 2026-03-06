import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { supabase } from '../../lib/supabase'
import StarRating from '../../components/StarRating'

export default function EditReview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [books, setBooks] = useState([])
  const [form, setForm] = useState(null)
  const [preview, setPreview] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    Promise.all([
      supabase.from('reviews').select('*').eq('id', id).single(),
      supabase.from('books').select('id, title, author').order('title'),
    ]).then(([{ data: reviewData }, { data: booksData }]) => {
      if (reviewData) {
        setForm({
          book_id: reviewData.book_id,
          synopsis: reviewData.synopsis || '',
          body: reviewData.body || '',
          rating: reviewData.rating,
          spoiler_flag: reviewData.spoiler_flag,
        })
      }
      setBooks(booksData || [])
      setFetching(false)
    })
  }, [id])

  function set(key, value) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.rating === 0) return setError('Please select a rating.')
    setError('')
    setLoading(true)

    const { error } = await supabase.from('reviews').update(form).eq('id', id)

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      navigate(`/reviews/${id}`)
    }
  }

  if (fetching) return <div className="loading">LOADING...</div>
  if (!form) return <div className="page"><div className="container"><p>Review not found.</p></div></div>

  return (
    <main className="page">
      <div className="container admin-form-page" style={{ maxWidth: '760px' }}>
        <div className="page-header">
          <h1>EDIT REVIEW</h1>
        </div>

        <div className="card" style={{ padding: '2rem' }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Book</label>
              <select
                className="form-select"
                value={form.book_id}
                onChange={e => set('book_id', e.target.value)}
              >
                {books.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.title} — {b.author}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Rating *</label>
              <StarRating value={form.rating} onChange={v => set('rating', v)} />
            </div>

            <div className="form-group">
              <label className="form-label">Short Synopsis</label>
              <textarea
                className="form-textarea"
                style={{ minHeight: '80px' }}
                value={form.synopsis}
                onChange={e => set('synopsis', e.target.value)}
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label className="form-label" style={{ margin: 0 }}>
                  Review Body (Markdown)
                </label>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setPreview(p => !p)}
                >
                  {preview ? 'Edit' : 'Preview'}
                </button>
              </div>
              {preview ? (
                <div className="markdown-preview review-body">
                  <ReactMarkdown>{form.body || '*Nothing to preview yet.*'}</ReactMarkdown>
                </div>
              ) : (
                <textarea
                  className="form-textarea"
                  value={form.body}
                  onChange={e => set('body', e.target.value)}
                />
              )}
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={form.spoiler_flag}
                  onChange={e => set('spoiler_flag', e.target.checked)}
                />
                <span className="form-label" style={{ margin: 0 }}>Contains spoilers</span>
              </label>
            </div>

            {error && <div className="form-error">{error}</div>}

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'SAVING...' : 'SAVE CHANGES'}
              </button>
              <button type="button" className="btn" onClick={() => navigate(-1)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  )
}
