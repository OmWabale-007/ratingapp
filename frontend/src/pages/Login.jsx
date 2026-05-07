import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await API.post('/auth/login', form);
      login(res.data.user, res.data.token);
      const role = res.data.user.role;
      if (role === 'admin') navigate('/admin/dashboard');
      else if (role === 'store_owner') navigate('/store-owner/dashboard');
      else navigate('/stores');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-900">
      <div className="animate-fade-in-up bg-dark-800 border border-neon-blue/20 p-8 rounded-xl shadow-lg shadow-neon-blue/10 w-full max-w-md neon-card">
        <h2 className="text-3xl font-bold text-center text-neon-cyan mb-6" style={{textShadow: '0 0 20px rgba(0,240,255,0.4)'}}>Login</h2>
        {error && <div className="bg-red-900/30 border border-red-500/30 text-red-400 p-3 rounded-md mb-4 text-sm animate-fade-in">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-2 bg-dark-700 border border-dark-500 text-gray-200 rounded-lg neon-input outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-4 py-2 bg-dark-700 border border-dark-500 text-gray-200 rounded-lg neon-input outline-none"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-neon-blue/90 hover:bg-neon-blue text-white py-2.5 rounded-lg font-medium neon-btn-cyan transition-all duration-300"
          >
            Login
          </button>
        </form>
        <p className="text-center mt-4 text-sm text-gray-500">
          Don't have an account?{' '}
          <Link to="/signup" className="text-neon-cyan hover:text-neon-purple font-medium transition-colors duration-300">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
