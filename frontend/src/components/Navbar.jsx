import { NavLink, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'

export default function Navbar() {
  const { user, signOut } = useAuth()

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">CLIB</Link>

        <ul className="navbar-links">
          <li>
            <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
              Library
            </NavLink>
          </li>
          <li>
            <NavLink to="/reviews" className={({ isActive }) => isActive ? 'active' : ''}>
              Reviews
            </NavLink>
          </li>
          <li>
            <NavLink to="/recommendations" className={({ isActive }) => isActive ? 'active' : ''}>
              Picks
            </NavLink>
          </li>
          <li>
            <NavLink to="/stats" className={({ isActive }) => isActive ? 'active' : ''}>
              Stats
            </NavLink>
          </li>
          {user && (
            <>
              <li>
                <NavLink to="/admin/books/new" className={({ isActive }) => isActive ? 'active' : ''}>
                  + Book
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/reviews/new" className={({ isActive }) => isActive ? 'active' : ''}>
                  + Review
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/categories" className={({ isActive }) => isActive ? 'active' : ''}>
                  Categories
                </NavLink>
              </li>
            </>
          )}
        </ul>

        <div className="navbar-right">
          <ThemeToggle />
          {user ? (
            <button className="btn btn-sm" onClick={signOut}>Logout</button>
          ) : (
            <Link to="/login" className="btn btn-sm btn-primary">Login</Link>
          )}
        </div>
      </div>
    </nav>
  )
}
