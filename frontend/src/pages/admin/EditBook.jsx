import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import TagInput from '../../components/TagInput'

const STATUS_OPTIONS = ['backlog', 'reading', 'finished', 'dnf']

export default function EditBook() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(null)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    supabase.from('categories').select('name').order('name').then(({ data }) => {
      setCategories(data?.map(c => c.name) || [])
    })

    supabase
      .from('books')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        if (data) {
          setForm({
            title: data.title,
            author: data.author,
            cover_image_url: data.cover_image_url || '',
            purchase_link: data.purchase_link || '',
            genres: data.genres || [],
            tags: data.tags || [],
            category: data.category || '',
            status: data.status,
            date_finished: data.date_finished || '',
            reread_count: data.reread_count ?? 0,
            is_recommended: data.is_recommended ?? false,
            recommendation_order: data.recommendation_order ?? '',
          })
        }
        setFetching(false)
      })
  }, [id])

  function set(key, value) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const payload = {
      ...form,
      cover_image_url: form.cover_image_url || null,
      purchase_link: form.purchase_link || null,
      date_finished: form.date_finished || null,
      category: form.category || null,
      reread_count: parseInt(form.reread_count, 10) || 0,
      recommendation_order: form.recommendation_order !== '' ? parseInt(form.recommendation_order, 10) : null,
    }

    const { error } = await supabase.from('books').update(payload).eq('id', id)

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      navigate(`/books/${id}`)
    }
  }

  if (fetching) return <div className="loading">LOADING...</div>
  if (!form) return <div className="page"><div className="container"><p>Book not found.</p></div></div>

  const showDateFinished = form.status === 'finished' || form.status === 'dnf'

  return (
    <main className="page">
      <div className="container admin-form-page">
        <div className="page-header">
          <h1>EDIT BOOK</h1>
        </div>

        <div className="card" style={{ padding: '2rem' }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                className="form-input"
                value={form.title}
                onChange={e => set('title', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Author *</label>
              <input
                className="form-input"
                value={form.author}
                onChange={e => set('author', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Cover Image URL</label>
              <input
                className="form-input"
                type="url"
                value={form.cover_image_url}
                onChange={e => set('cover_image_url', e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Purchase Link</label>
              <input
                className="form-input"
                type="url"
                value={form.purchase_link}
                onChange={e => set('purchase_link', e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Genres</label>
              <TagInput value={form.genres} onChange={v => set('genres', v)} />
            </div>

            <div className="form-group">
              <label className="form-label">Tags</label>
              <TagInput value={form.tags} onChange={v => set('tags', v)} />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={form.category}
                onChange={e => set('category', e.target.value)}
              >
                <option value="">— None —</option>
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={form.status}
                onChange={e => set('status', e.target.value)}
              >
                {STATUS_OPTIONS.map(s => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {showDateFinished && (
              <div className="form-group">
                <label className="form-label">Date Finished</label>
                <input
                  className="form-input"
                  type="date"
                  value={form.date_finished}
                  onChange={e => set('date_finished', e.target.value)}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Times Reread</label>
              <input
                className="form-input"
                type="number"
                min="0"
                value={form.reread_count}
                onChange={e => set('reread_count', e.target.value)}
                style={{ maxWidth: '160px' }}
              />
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={form.is_recommended}
                  onChange={e => set('is_recommended', e.target.checked)}
                />
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent-cyan)' }}>
                  Featured Recommendation
                </span>
              </label>
            </div>

            {form.is_recommended && (
              <div className="form-group">
                <label className="form-label">Recommendation Order (1 = top)</label>
                <input
                  className="form-input"
                  type="number"
                  min="1"
                  max="5"
                  value={form.recommendation_order}
                  onChange={e => set('recommendation_order', e.target.value)}
                  placeholder="1–5"
                  style={{ maxWidth: '160px' }}
                />
              </div>
            )}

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
