import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) return null;

  const isManager = user.userRole === 'manager';

  return (
    <nav className="bg-blue-800 text-white px-6 py-3 flex items-center justify-between shadow">
      <Link to="/" className="text-xl font-bold tracking-wide">🚌 YK Company</Link>
      <div className="flex items-center gap-4 text-sm">
        {isManager && (
          <>
            <Link to="/buses" className="hover:underline">Buses</Link>
            <Link to="/schedules" className="hover:underline">Schedules</Link>
            <Link to="/bookings" className="hover:underline">Bookings</Link>
            <Link to="/report" className="hover:underline">Report</Link>
          </>
        )}
        {!isManager && (
          <>
            <Link to="/search" className="hover:underline">Search Trips</Link>
            <Link to="/my-bookings" className="hover:underline">My Bookings</Link>
          </>
        )}
        <span className="text-blue-200">Hi, {user.userName}</span>
        <button onClick={handleLogout} className="bg-red-600 px-3 py-1 rounded text-xs hover:bg-red-700">
          Logout
        </button>
      </div>
    </nav>
  );
}
