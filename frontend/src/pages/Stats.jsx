import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import PieChart, { COLORS } from '../components/PieChart'

const CURRENT_YEAR = new Date().getFullYear()

function StatCard({ label, value, sub, accent }) {
  return (
    <div className="card stat-card">
      <div className="stat-card-value" style={accent ? { color: accent } : undefined}>{value ?? '—'}</div>
      <div className="stat-card-label">{label}</div>
      {sub && <div className="stat-card-sub">{sub}</div>}
    </div>
  )
}

export default function Stats() {
  const { user } = useAuth()
  const [books, setBooks] = useState([])
  const [reviews, setReviews] = useState([])
  const [goal, setGoal] = useState(null)
  const [goalInput, setGoalInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [savingGoal, setSavingGoal] = useState(false)

  useEffect(() => {
    async function load() {
      const [{ data: bookData }, { data: reviewData }, { data: settingData }] = await Promise.all([
        supabase.from('books').select('id, title, status, date_finished, genres, category, reread_count, cover_image_url'),
        supabase.from('reviews').select('rating, book_id'),
        supabase.from('settings').select('value').eq('key', 'reading_goal').maybeSingle(),
      ])
      setBooks(bookData || [])
      setReviews(reviewData || [])
      const g = settingData?.value ? parseInt(settingData.value, 10) : null
      setGoal(g)
      setGoalInput(g ? String(g) : '')
      setLoading(false)
    }
    load()
  }, [])

  async function saveGoal(e) {
    e.preventDefault()
    const val = parseInt(goalInput, 10)
    if (!val || val < 1) return
    setSavingGoal(true)
    await supabase.from('settings').upsert({ key: 'reading_goal', value: String(val) })
    setGoal(val)
    setSavingGoal(false)
  }

  if (loading) return <div className="loading">LOADING STATS...</div>

  // ── Derived data ──────────────────────────────────────────────
  const booksThisYear = books.filter(
    b => b.status === 'finished' && b.date_finished?.startsWith(String(CURRENT_YEAR))
  )

  const goalPct = goal ? Math.min(100, Math.round((booksThisYear.length / goal) * 100)) : null

  const avgRating = reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null

  // Genre distribution (all books)
  const genreCounts = {}
  books.forEach(b => b.genres?.forEach(g => { genreCounts[g] = (genreCounts[g] || 0) + 1 }))
  const genreData = Object.entries(genreCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([label, value], i) => ({ label, value, color: COLORS[i % COLORS.length] }))
  const topGenre = genreData[0]?.label ?? null

  // Category distribution (all books with a category)
  const catCounts = {}
  books.forEach(b => { if (b.category) catCounts[b.category] = (catCounts[b.category] || 0) + 1 })
  const catData = Object.entries(catCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([label, value], i) => ({ label, value, color: COLORS[i % COLORS.length] }))
  const topCategory = catData[0]?.label ?? null

  // Top 5 reread
  const topReread = [...books]
    .filter(b => b.reread_count > 0)
    .sort((a, b) => b.reread_count - a.reread_count)
    .slice(0, 5)

  const totalRereads = books.reduce((s, b) => s + (b.reread_count || 0), 0)

  return (
    <main className="page">
      <div className="container">
        <div className="page-header">
          <h1>STATS</h1>
          <p>{CURRENT_YEAR} · {books.length} total {books.length === 1 ? 'entry' : 'entries'} in library</p>
        </div>

        {/* ── Reading Goal (admin) ── */}
        {user && (
          <div className="card" style={{ padding: '1.25rem 1.5rem', marginBottom: '2rem' }}>
            <form onSubmit={saveGoal} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <label className="form-label" style={{ margin: 0, whiteSpace: 'nowrap' }}>
                {CURRENT_YEAR} Reading Goal
              </label>
              <input
                className="form-input"
                type="number"
                min="1"
                value={goalInput}
                onChange={e => setGoalInput(e.target.value)}
                placeholder="e.g. 52"
                style={{ width: '120px' }}
              />
              <button className="btn btn-primary" type="submit" disabled={savingGoal}>
                {savingGoal ? 'SAVING...' : 'SET GOAL'}
              </button>
            </form>
          </div>
        )}

        {/* ── Reading goal progress ── */}
        {goal && (
          <div className="card" style={{ padding: '1.25rem 1.5rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.68rem', letterSpacing: '0.1em', color: 'var(--accent-cyan)' }}>
                {CURRENT_YEAR} READING GOAL
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {booksThisYear.length} / {goal} books ({goalPct}%)
              </span>
            </div>
            <div style={{ height: '8px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${goalPct}%`,
                background: goalPct >= 100
                  ? 'var(--accent-green)'
                  : 'linear-gradient(90deg, var(--accent-cyan), var(--accent-purple))',
                borderRadius: '4px',
                transition: 'width 0.6s ease',
              }} />
            </div>
          </div>
        )}

        {/* ── Stat cards ── */}
        <div className="stats-grid">
          <StatCard
            label={`Books Read in ${CURRENT_YEAR}`}
            value={booksThisYear.length}
            accent="var(--accent-cyan)"
          />
          <StatCard
            label="Average Rating"
            value={avgRating ? `${avgRating} / 5` : null}
            sub={`${reviews.length} reviews`}
            accent="var(--accent-yellow)"
          />
          <StatCard
            label="Top Genre"
            value={topGenre}
            sub={topGenre ? `${genreCounts[topGenre]} books` : null}
            accent="var(--accent-magenta)"
          />
          <StatCard
            label="Top Category"
            value={topCategory}
            sub={topCategory ? `${catCounts[topCategory]} books` : null}
            accent="var(--accent-purple)"
          />
          <StatCard
            label="Total Rereads"
            value={totalRereads}
            sub={totalRereads > 0 ? `across ${books.filter(b => b.reread_count > 0).length} books` : null}
            accent="var(--accent-green)"
          />
          <StatCard
            label="Total in Library"
            value={books.length}
            sub={`${books.filter(b => b.status === 'finished').length} finished`}
          />
        </div>

        {/* ── Charts ── */}
        <div className="charts-row">
          {genreData.length > 0 && (
            <div className="card chart-card">
              <h3 className="chart-title">Genre Distribution</h3>
              <PieChart data={genreData} size={180} />
            </div>
          )}
          {catData.length > 0 && (
            <div className="card chart-card">
              <h3 className="chart-title">Category Distribution</h3>
              <PieChart data={catData} size={180} />
            </div>
          )}
        </div>

        {/* ── Top 5 Reread ── */}
        {topReread.length > 0 && (
          <div style={{ marginTop: '2.5rem' }}>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', letterSpacing: '0.1em', color: 'var(--accent-cyan)', marginBottom: '1rem' }}>
              TOP REREADS
            </h2>
            <div className="card" style={{ overflow: 'hidden' }}>
              {topReread.map((book, i) => (
                <Link
                  key={book.id}
                  to={`/books/${book.id}`}
                  className="reread-row"
                  style={{ textDecoration: 'none' }}
                >
                  <span className="reread-rank">#{i + 1}</span>
                  {book.cover_image_url
                    ? <img src={book.cover_image_url} alt={book.title} className="reread-cover" />
                    : <div className="reread-cover reread-cover-placeholder">◈</div>
                  }
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.82rem', color: 'var(--text-primary)', letterSpacing: '0.03em' }}>
                      {book.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {book.category && <span className="badge badge-category" style={{ marginRight: '0.4rem' }}>{book.category}</span>}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', color: 'var(--accent-green)', fontWeight: 700 }}>
                      {book.reread_count}×
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'var(--font-heading)', letterSpacing: '0.08em' }}>
                      rereads
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
