import { HashRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './pages/Dashboard'
import BookDetail from './pages/BookDetail'
import ReviewFeed from './pages/ReviewFeed'
import ReviewDetail from './pages/ReviewDetail'
import Login from './pages/Login'
import AddBook from './pages/admin/AddBook'
import EditBook from './pages/admin/EditBook'
import AddReview from './pages/admin/AddReview'
import EditReview from './pages/admin/EditReview'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HashRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/reviews" element={<ReviewFeed />} />
            <Route path="/reviews/:id" element={<ReviewDetail />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/admin/books/new"
              element={<ProtectedRoute><AddBook /></ProtectedRoute>}
            />
            <Route
              path="/admin/books/:id/edit"
              element={<ProtectedRoute><EditBook /></ProtectedRoute>}
            />
            <Route
              path="/admin/reviews/new"
              element={<ProtectedRoute><AddReview /></ProtectedRoute>}
            />
            <Route
              path="/admin/reviews/:id/edit"
              element={<ProtectedRoute><EditReview /></ProtectedRoute>}
            />
          </Routes>
        </HashRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
