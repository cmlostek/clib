import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import TagInput from '../../components/TagInput'

const STATUS_OPTIONS = ['backlog', 'reading', 'finished', 'dnf']
const VALID_STATUSES = new Set(STATUS_OPTIONS)
const PREVIEW_ROWS = 10
const CSV_CHUNK_SIZE = 500
const tdStyle = { padding: '0.4rem 0.6rem', borderBottom: '1px solid var(--border)' }

const INITIAL = {
  title: '',
  author: '',
  cover_image_url: '',
  purchase_link: '',
  genres: [],
  tags: [],
  category: '',
  status: 'backlog',
  date_finished: '',
}

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/)
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/['"]/g, ''))
  return lines.slice(1).map(line => {
    // Handle quoted fields
    const cols = []
    let cur = '', inQuote = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (ch === '"') { inQuote = !inQuote }
      else if (ch === ',' && !inQuote) { cols.push(cur); cur = '' }
      else { cur += ch }
    }
    cols.push(cur)

    const row = {}
    headers.forEach((h, i) => { row[h] = (cols[i] || '').trim() })
    return row
  }).filter(r => r.title)
}

function rowToBook(row) {
  const status = VALID_STATUSES.has(row.status?.toLowerCase()) ? row.status.toLowerCase() : 'finished'
  return {
    title: row.title,
    author: row.author || '',
    cover_image_url: row.cover_image_url || null,
    purchase_link: row.purchase_link || null,
    genres: row.genres ? row.genres.split(';').map(s => s.trim()).filter(Boolean) : [],
    tags: row.tags ? row.tags.split(';').map(s => s.trim()).filter(Boolean) : [],
    category: row.category || null,
    status,
    date_finished: row.date_finished || null,
  }
}

export default function AddBook() {
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [csvPreview, setCsvPreview] = useState(null)
  const [csvError, setCsvError] = useState('')
  const [csvLoading, setCsvLoading] = useState(false)
  const [csvResult, setCsvResult] = useState(null)
  const fileInputRef = useRef()
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => { mountedRef.current = false }
  }, [])

  useEffect(() => {
    supabase.from('categories').select('name').order('name').then(({ data }) => {
      setCategories(data?.map(c => c.name) || [])
    })
  }, [])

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
    }

    const { data, error } = await supabase.from('books').insert([payload]).select().single()

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      navigate(`/books/${data.id}`)
    }
  }

  function handleFileChange(e) {
    setCsvError('')
    setCsvResult(null)
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      if (!mountedRef.current) return
      const rows = parseCSV(ev.target.result)
      if (rows.length === 0) {
        setCsvError('No valid rows found. Make sure the CSV has a header row and a "title" column.')
        setCsvPreview(null)
      } else {
        setCsvPreview(rows.map(rowToBook))
      }
    }
    reader.readAsText(file)
  }

  async function handleCsvImport() {
    if (!csvPreview?.length) return
    setCsvLoading(true)
    setCsvError('')
    const chunks = []
    for (let i = 0; i < csvPreview.length; i += CSV_CHUNK_SIZE) {
      chunks.push(csvPreview.slice(i, i + CSV_CHUNK_SIZE))
    }
    let err = null
    for (const chunk of chunks) {
      const { error } = await supabase.from('books').insert(chunk)
      if (error) { err = error; break }
    }
    setCsvLoading(false)
    if (err) {
      setCsvError(err.message)
    } else {
      setCsvResult(csvPreview.length)
      setCsvPreview(null)
      fileInputRef.current.value = ''
    }
  }

  const showDateFinished = form.status === 'finished' || form.status === 'dnf'

  return (
    <main className="page">
      <div className="container admin-form-page">
        <div className="page-header">
          <h1>ADD BOOK</h1>
        </div>

        {/* CSV Import */}
        <div className="card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', letterSpacing: '0.05em' }}>IMPORT FROM CSV</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Columns: <code>title, author, status, date_finished, genres, tags, category, cover_image_url, purchase_link</code>
            <br />Use semicolons to separate multiple genres/tags (e.g. <code>Fiction;Sci-Fi</code>).
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              style={{ fontSize: '0.85rem' }}
            />
            {csvPreview && (<>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleCsvImport}
                disabled={csvLoading}
              >
                {csvLoading ? 'IMPORTING...' : `IMPORT ${csvPreview.length} BOOK${csvPreview.length !== 1 ? 'S' : ''}`}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => { setCsvPreview(null); fileInputRef.current.value = '' }}
              >
                Cancel
              </button>
            </>)}
          </div>
          {csvError && <div className="form-error" style={{ marginTop: '0.75rem' }}>{csvError}</div>}
          {csvResult && (
            <div style={{ marginTop: '0.75rem', color: 'var(--accent)', fontSize: '0.9rem', fontWeight: 600 }}>
              Successfully imported {csvResult} book{csvResult !== 1 ? 's' : ''}.
            </div>
          )}
          {csvPreview && (
            <div style={{ marginTop: '1rem', overflowX: 'auto' }}>
              <table style={{ width: '100%', fontSize: '0.78rem', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['title', 'author', 'status', 'date_finished', 'genres', 'tags', 'category'].map(col => (
                      <th key={col} style={{ textAlign: 'left', padding: '0.4rem 0.6rem', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>
                        {col.toUpperCase()}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {csvPreview.slice(0, PREVIEW_ROWS).map((book, i) => (
                    <tr key={i}>
                      <td style={tdStyle}>{book.title}</td>
                      <td style={tdStyle}>{book.author}</td>
                      <td style={tdStyle}>{book.status}</td>
                      <td style={tdStyle}>{book.date_finished || '—'}</td>
                      <td style={tdStyle}>{book.genres.join(', ') || '—'}</td>
                      <td style={tdStyle}>{book.tags.join(', ') || '—'}</td>
                      <td style={tdStyle}>{book.category || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {csvPreview.length > PREVIEW_ROWS && (
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  ...and {csvPreview.length - PREVIEW_ROWS} more
                </p>
              )}
            </div>
          )}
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
                placeholder="Book title"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Author *</label>
              <input
                className="form-input"
                value={form.author}
                onChange={e => set('author', e.target.value)}
                required
                placeholder="Author name"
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
              <TagInput
                value={form.genres}
                onChange={v => set('genres', v)}
                placeholder="Type genre, press Enter..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tags</label>
              <TagInput
                value={form.tags}
                onChange={v => set('tags', v)}
                placeholder="Type tag, press Enter..."
              />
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

            {error && <div className="form-error">{error}</div>}

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'SAVING...' : 'ADD BOOK'}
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
