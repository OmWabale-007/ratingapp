import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import { validateName, validateEmail, validateAddress, validatePassword } from '../utils/validation';

export default function AdminAddUser() {
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'user' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState('');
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
    setSuccess('');
    if (!validate()) return;
    try {
      await API.post('/admin/users', form);
      setSuccess('User added successfully');
      setTimeout(() => navigate('/admin/users'), 1500);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add user';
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
    <div className="max-w-lg mx-auto mt-10 p-6 bg-dark-800 border border-neon-blue/20 rounded-xl shadow-lg shadow-neon-blue/10 neon-card animate-fade-in-up">
      <h2 className="text-2xl font-bold text-neon-cyan mb-6" style={{textShadow: '0 0 15px rgba(0,240,255,0.4)'}}>Add New User</h2>
      {apiError && <div className="bg-red-900/30 border border-red-500/30 text-red-400 p-3 rounded-md mb-4 text-sm animate-fade-in">{apiError}</div>}
      {success && <div className="bg-green-900/30 border border-green-500/30 text-green-400 p-3 rounded-md mb-4 text-sm animate-fade-in">{success}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">Name (20-60 characters)</label>
          <input type="text" value={form.name} onChange={e => handleChange('name', e.target.value)}
            className={`w-full px-4 py-2 bg-dark-700 border rounded-lg neon-input outline-none text-gray-200 ${errors.name ? 'border-red-500/50' : 'border-dark-500'}`} required />
          {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
          <input type="email" value={form.email} onChange={e => handleChange('email', e.target.value)}
            className={`w-full px-4 py-2 bg-dark-700 border rounded-lg neon-input outline-none text-gray-200 ${errors.email ? 'border-red-500/50' : 'border-dark-500'}`} required />
          {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">Address (max 400 chars)</label>
          <textarea value={form.address} onChange={e => handleChange('address', e.target.value)} rows={2}
            className={`w-full px-4 py-2 bg-dark-700 border rounded-lg neon-input outline-none text-gray-200 ${errors.address ? 'border-red-500/50' : 'border-dark-500'}`} />
          {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">Password (8-16 chars, 1 uppercase, 1 special)</label>
          <input type="password" value={form.password} onChange={e => handleChange('password', e.target.value)}
            className={`w-full px-4 py-2 bg-dark-700 border rounded-lg neon-input outline-none text-gray-200 ${errors.password ? 'border-red-500/50' : 'border-dark-500'}`} required />
          {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">Role</label>
          <select value={form.role} onChange={e => handleChange('role', e.target.value)}
            className="w-full px-4 py-2 bg-dark-700 border border-dark-500 rounded-lg neon-input outline-none text-gray-200">
            <option value="user">Normal User</option>
            <option value="store_owner">Store Owner</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button type="submit" className="w-full bg-neon-purple/80 hover:bg-neon-purple text-white py-2.5 rounded-lg font-medium neon-btn-purple transition-all duration-300">
          Add User
        </button>
      </form>
    </div>
  );
}
