import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';
import { validateName, validateEmail, validateAddress, validatePassword } from '../utils/validation';

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};
    const nameErr = validateName(form.name);
    if (nameErr) newErrors.name = nameErr;
    const emailErr = validateEmail(form.email);
    if (emailErr) newErrors.email = emailErr;
    const addressErr = validateAddress(form.address);
    if (addressErr) newErrors.address = addressErr;
    const passwordErr = validatePassword(form.password);
    if (passwordErr) newErrors.password = passwordErr;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    try {
      await API.post('/auth/signup', form);
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.message || 'Signup failed';
      if (err.response?.data?.errors) {
        const msgs = err.response.data.errors.map(e => e.msg).join(', ');
        setApiError(msgs);
      } else {
        setApiError(msg);
      }
    }
  };

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });
    setErrors({ ...errors, [field]: '' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-900 py-10">
      <div className="animate-fade-in-up bg-dark-800 border border-neon-blue/20 p-8 rounded-xl shadow-lg shadow-neon-blue/10 w-full max-w-md neon-card">
        <h2 className="text-3xl font-bold text-center text-neon-cyan mb-6" style={{textShadow: '0 0 20px rgba(0,240,255,0.4)'}}>Sign Up</h2>
        {apiError && <div className="bg-red-900/30 border border-red-500/30 text-red-400 p-3 rounded-md mb-4 text-sm animate-fade-in">{apiError}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Name (20-60 characters)</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className={`w-full px-4 py-2 bg-dark-700 border rounded-lg neon-input outline-none text-gray-200 ${errors.name ? 'border-red-500/50' : 'border-dark-500'}`}
              required
            />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className={`w-full px-4 py-2 bg-dark-700 border rounded-lg neon-input outline-none text-gray-200 ${errors.email ? 'border-red-500/50' : 'border-dark-500'}`}
              required
            />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Address (max 400 chars)</label>
            <textarea
              value={form.address}
              onChange={(e) => handleChange('address', e.target.value)}
              rows={2}
              className={`w-full px-4 py-2 bg-dark-700 border rounded-lg neon-input outline-none text-gray-200 ${errors.address ? 'border-red-500/50' : 'border-dark-500'}`}
            />
            {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Password (8-16 chars, 1 uppercase, 1 special)</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              className={`w-full px-4 py-2 bg-dark-700 border rounded-lg neon-input outline-none text-gray-200 ${errors.password ? 'border-red-500/50' : 'border-dark-500'}`}
              required
            />
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
          </div>
          <button
            type="submit"
            className="w-full bg-neon-purple/80 hover:bg-neon-purple text-white py-2.5 rounded-lg font-medium neon-btn-purple transition-all duration-300"
          >
            Sign Up
          </button>
        </form>
        <p className="text-center mt-4 text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="text-neon-cyan hover:text-neon-purple font-medium transition-colors duration-300">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
