import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { supabase } from '../../lib/supabase'
import StarRating from '../../components/StarRating'

export default function AddReview() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preselectedBookId = searchParams.get('book') || ''

  const [books, setBooks] = useState([])
  const [form, setForm] = useState({
    book_id: preselectedBookId,
    synopsis: '',
    body: '',
    rating: 0,
    spoiler_flag: false,
  })
  const [preview, setPreview] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase
      .from('books')
      .select('id, title, author')
      .order('title')
      .then(({ data }) => setBooks(data || []))
  }, [])

  function set(key, value) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.book_id) return setError('Please select a book.')
    if (form.rating === 0) return setError('Please select a rating.')
    setError('')
    setLoading(true)

    const { data, error } = await supabase
      .from('reviews')
      .insert([form])
      .select()
      .single()

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      navigate(`/reviews/${data.id}`)
    }
  }

  return (
    <main className="page">
      <div className="container admin-form-page" style={{ maxWidth: '760px' }}>
        <div className="page-header">
          <h1>WRITE REVIEW</h1>
        </div>

        <div className="card" style={{ padding: '2rem' }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Book *</label>
              <select
                className="form-select"
                value={form.book_id}
                onChange={e => set('book_id', e.target.value)}
                required
              >
                <option value="">Select a book...</option>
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
                placeholder="A brief, spoiler-free summary shown on the review feed..."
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
                  placeholder="Write your full review in Markdown..."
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
                {loading ? 'PUBLISHING...' : 'PUBLISH REVIEW'}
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
