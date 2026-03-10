import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import BookCard from '../components/BookCard'

const STATUS_OPTIONS = ['all', 'reading', 'finished', 'backlog', 'dnf']
const SORT_OPTIONS = [
  { value: 'created_at', label: 'Date Added' },
  { value: 'date_finished', label: 'Date Finished' },
  { value: 'title', label: 'Title (A-Z)' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const [books, setBooks] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState('created_at')

  useEffect(() => {
    supabase.from('categories').select('name').order('name').then(({ data }) => {
      setCategories(data?.map(c => c.name) || [])
    })
  }, [])

  useEffect(() => {
    fetchBooks()
  }, [statusFilter, categoryFilter, sortBy])

  async function fetchBooks() {
    setLoading(true)
    let query = supabase
      .from('books')
      .select('*, reviews(rating)')
      .order(sortBy, { ascending: sortBy === 'title' })

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter)
    }

    if (categoryFilter !== 'all') {
      query = query.eq('category', categoryFilter)
    }

    const { data } = await query
    setBooks(data || [])
    setLoading(false)
  }

  const filtered = books.filter(b => {
    const q = search.toLowerCase()
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.genres?.some(g => g.toLowerCase().includes(q))
    )
  })

  return (
    <main className="page">
      <div className="container">
        <div
          className="page-header"
          style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}
        >
          <div>
            <h1>LIBRARY</h1>
            <p>{books.length} {books.length === 1 ? 'entry' : 'entries'} in collection</p>
          </div>
          {user && (
            <Link to="/admin/books/new" className="btn btn-primary">+ Add Book</Link>
          )}
        </div>

        <div className="filter-bar">
          <input
            className="form-input filter-search"
            placeholder="Search title, author, genre..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="form-select"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{ width: 'auto' }}
          >
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>
                {s === 'all' ? 'All Status' : s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
          {categories.length > 0 && (
            <select
              className="form-select"
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="all">All Categories</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}
          <select
            className="form-select"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            style={{ width: 'auto' }}
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="loading">SCANNING LIBRARY...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <h3>{search || statusFilter !== 'all' || categoryFilter !== 'all' ? 'No matches found' : 'Library is empty'}</h3>
            <p>{user ? 'Add your first book to get started.' : 'Check back soon.'}</p>
          </div>
        ) : (
          <div className="books-grid">
            {filtered.map(book => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
