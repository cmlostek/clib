import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [newName, setNewName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchCategories()
  }, [])

  async function fetchCategories() {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('name')
    setCategories(data || [])
  }

  async function handleAdd(e) {
    e.preventDefault()
    const name = newName.trim()
    if (!name) return
    setError('')
    setLoading(true)

    const { error } = await supabase.from('categories').insert([{ name }])
    if (error) {
      setError(error.message)
    } else {
      setNewName('')
      await fetchCategories()
    }
    setLoading(false)
  }

  async function handleDelete(id) {
    const { error } = await supabase.from('categories').delete().eq('id', id)
    if (!error) {
      setCategories(prev => prev.filter(c => c.id !== id))
    }
  }

  return (
    <main className="page">
      <div className="container admin-form-page">
        <div className="page-header">
          <h1>CATEGORIES</h1>
          <p>Manage book format / medium categories</p>
        </div>

        <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              className="form-input"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="New category (e.g. Kindle, Audiobook, Manga...)"
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn btn-primary" disabled={loading || !newName.trim()}>
              {loading ? 'ADDING...' : 'ADD'}
            </button>
          </form>
          {error && <div className="form-error" style={{ marginTop: '0.75rem' }}>{error}</div>}
        </div>

        <div className="card" style={{ padding: '1.5rem' }}>
          {categories.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>
              No categories yet. Add one above.
            </p>
          ) : (
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {categories.map(cat => (
                <li
                  key={cat.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.6rem 0.75rem',
                    borderRadius: 'var(--radius)',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-input)',
                  }}
                >
                  <span className="badge badge-category">{cat.name}</span>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(cat.id)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  )
}
