import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function NavBar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-semibold">Quiz App</Link>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link to="/profile" className="hover:underline">{user.name}</Link>
              <button
                className="px-3 py-1 rounded bg-gray-900 text-white"
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
              >Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:underline">Login</Link>
              <Link to="/register" className="hover:underline">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
