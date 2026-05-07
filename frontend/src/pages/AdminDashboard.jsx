import { useState, useEffect } from 'react';
import API from '../api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });

  useEffect(() => {
    API.get('/admin/dashboard').then(res => setStats(res.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 page-enter">
      <h1 className="text-3xl font-bold text-neon-cyan mb-8" style={{textShadow: '0 0 15px rgba(0,240,255,0.4)'}}>Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="animate-fade-in-up bg-dark-800 border border-neon-cyan/20 rounded-xl shadow-lg shadow-neon-cyan/5 p-6 neon-card" style={{animationDelay: '0.1s'}}>
          <h3 className="text-lg font-semibold text-gray-400">Total Users</h3>
          <p className="text-4xl font-bold text-neon-cyan mt-2" style={{textShadow: '0 0 20px rgba(0,240,255,0.5)'}}>{stats.totalUsers}</p>
        </div>
        <div className="animate-fade-in-up bg-dark-800 border border-neon-green/20 rounded-xl shadow-lg shadow-neon-green/5 p-6 neon-card" style={{animationDelay: '0.2s'}}>
          <h3 className="text-lg font-semibold text-gray-400">Total Stores</h3>
          <p className="text-4xl font-bold text-neon-green mt-2" style={{textShadow: '0 0 20px rgba(57,255,20,0.5)'}}>{stats.totalStores}</p>
        </div>
        <div className="animate-fade-in-up bg-dark-800 border border-neon-purple/20 rounded-xl shadow-lg shadow-neon-purple/5 p-6 neon-card" style={{animationDelay: '0.3s'}}>
          <h3 className="text-lg font-semibold text-gray-400">Total Ratings</h3>
          <p className="text-4xl font-bold text-neon-purple mt-2" style={{textShadow: '0 0 20px rgba(176,38,255,0.5)'}}>{stats.totalRatings}</p>
        </div>
      </div>
    </div>
  );
}
