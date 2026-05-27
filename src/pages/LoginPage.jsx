import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await login(userName, password);
      navigate(data.user.userRole === 'manager' ? '/buses' : '/search');
    } catch (err) {
      setError(err.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded shadow w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-1 text-center text-blue-800">🚌 YK Company</h1>
        <p className="text-center text-gray-500 mb-6 text-sm">Bus Booking System</p>
        {error && <p className="text-red-600 text-sm mb-3 text-center">{error}</p>}
        <label className="block text-sm font-medium mb-1">Username</label>
        <input value={userName} onChange={(e) => setUserName(e.target.value)}
          className="w-full border rounded px-3 py-2 mb-3 text-sm" required />
        <label className="block text-sm font-medium mb-1">Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          className="w-full border rounded px-3 py-2 mb-4 text-sm" required />
        <button className="w-full bg-blue-700 text-white py-2 rounded hover:bg-blue-800 text-sm font-medium">
          Login
        </button>
        <p className="text-center mt-4 text-sm text-gray-600">
          No account? <Link to="/register" className="text-blue-700 underline">Register</Link>
        </p>
      </form>
    </div>
  );
}
