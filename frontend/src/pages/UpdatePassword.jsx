import { useState } from 'react';
import API from '../api';
import { validatePassword } from '../utils/validation';

export default function UpdatePassword() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const validate = () => {
    const newErrors = {};
    if (!form.currentPassword) newErrors.currentPassword = 'Current password is required';
    const passwordErr = validatePassword(form.newPassword);
    if (passwordErr) newErrors.newPassword = passwordErr;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!validate()) return;
    try {
      await API.put('/auth/password', form);
      setSuccess('Password updated successfully');
      setForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update password');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-dark-800 border border-neon-blue/20 rounded-xl shadow-lg shadow-neon-blue/10 neon-card animate-fade-in-up">
      <h2 className="text-2xl font-bold text-neon-cyan mb-6" style={{textShadow: '0 0 15px rgba(0,240,255,0.4)'}}>Update Password</h2>
      {success && <div className="bg-green-900/30 border border-green-500/30 text-green-400 p-3 rounded-md mb-4 text-sm animate-fade-in">{success}</div>}
      {error && <div className="bg-red-900/30 border border-red-500/30 text-red-400 p-3 rounded-md mb-4 text-sm animate-fade-in">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">Current Password</label>
          <input
            type="password"
            value={form.currentPassword}
            onChange={(e) => { setForm({ ...form, currentPassword: e.target.value }); setErrors({ ...errors, currentPassword: '' }); }}
            className={`w-full px-4 py-2 bg-dark-700 border rounded-lg neon-input outline-none text-gray-200 ${errors.currentPassword ? 'border-red-500/50' : 'border-dark-500'}`}
            required
          />
          {errors.currentPassword && <p className="text-red-400 text-xs mt-1">{errors.currentPassword}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">New Password (8-16 chars, 1 uppercase, 1 special)</label>
          <input
            type="password"
            value={form.newPassword}
            onChange={(e) => { setForm({ ...form, newPassword: e.target.value }); setErrors({ ...errors, newPassword: '' }); }}
            className={`w-full px-4 py-2 bg-dark-700 border rounded-lg neon-input outline-none text-gray-200 ${errors.newPassword ? 'border-red-500/50' : 'border-dark-500'}`}
            required
          />
          {errors.newPassword && <p className="text-red-400 text-xs mt-1">{errors.newPassword}</p>}
        </div>
        <button
          type="submit"
          className="w-full bg-neon-blue/80 hover:bg-neon-blue text-white py-2.5 rounded-lg font-medium neon-btn-cyan transition-all duration-300"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}
