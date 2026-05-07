import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');

  const fetchStores = async () => {
    const params = { ...filters, sortBy, sortOrder, page, limit: 10 };
    Object.keys(params).forEach(k => { if (!params[k]) delete params[k]; });
    try {
      const res = await API.get('/admin/stores', { params });
      setStores(res.data.stores);
      setTotal(res.data.total);
    } catch {}
  };

  useEffect(() => { fetchStores(); }, [page, sortBy, sortOrder]);

  const handleFilter = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStores();
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setSortOrder('ASC');
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return '↕';
    return sortOrder === 'ASC' ? '↑' : '↓';
  };

  const totalPages = Math.ceil(total / 10);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 page-enter">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-neon-cyan" style={{textShadow: '0 0 15px rgba(0,240,255,0.4)'}}>Stores</h1>
        <Link to="/admin/add-store" className="bg-neon-blue/80 hover:bg-neon-blue text-white px-4 py-2 rounded-lg font-medium neon-btn-cyan transition-all duration-300">
          Add Store
        </Link>
      </div>

      <form onSubmit={handleFilter} className="bg-dark-800 border border-neon-blue/20 p-4 rounded-xl shadow-lg shadow-neon-blue/5 mb-6 neon-card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input placeholder="Filter by Name" value={filters.name} onChange={e => setFilters({...filters, name: e.target.value})} className="px-3 py-2 bg-dark-700 border border-dark-500 text-gray-200 rounded-lg neon-input outline-none" />
          <input placeholder="Filter by Email" value={filters.email} onChange={e => setFilters({...filters, email: e.target.value})} className="px-3 py-2 bg-dark-700 border border-dark-500 text-gray-200 rounded-lg neon-input outline-none" />
          <input placeholder="Filter by Address" value={filters.address} onChange={e => setFilters({...filters, address: e.target.value})} className="px-3 py-2 bg-dark-700 border border-dark-500 text-gray-200 rounded-lg neon-input outline-none" />
          <button type="submit" className="bg-neon-blue/80 hover:bg-neon-blue text-white px-4 py-2 rounded-lg font-medium neon-btn-cyan transition-all duration-300">Apply</button>
        </div>
      </form>

      <div className="bg-dark-800 border border-neon-blue/20 rounded-xl shadow-lg shadow-neon-blue/5 overflow-hidden neon-card">
        <table className="w-full">
          <thead className="bg-dark-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-neon-cyan uppercase tracking-wider cursor-pointer hover:text-neon-pink transition-colors" onClick={() => handleSort('name')}>Name {getSortIcon('name')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-neon-cyan uppercase tracking-wider cursor-pointer hover:text-neon-pink transition-colors" onClick={() => handleSort('email')}>Email {getSortIcon('email')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-neon-cyan uppercase tracking-wider cursor-pointer hover:text-neon-pink transition-colors" onClick={() => handleSort('address')}>Address {getSortIcon('address')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-neon-cyan uppercase tracking-wider cursor-pointer hover:text-neon-pink transition-colors" onClick={() => handleSort('rating')}>Rating {getSortIcon('rating')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-600">
            {stores.map(s => (
              <tr key={s.id} className="table-row-glow">
                <td className="px-6 py-4 text-sm text-gray-200">{s.name}</td>
                <td className="px-6 py-4 text-sm text-gray-400">{s.email}</td>
                <td className="px-6 py-4 text-sm text-gray-400">{s.address}</td>
                <td className="px-6 py-4 text-sm">
                  <span className="text-yellow-400" style={{textShadow: '0 0 5px rgba(255,200,0,0.3)'}}>{'★'.repeat(Math.round(s.rating || 0))}{'☆'.repeat(5 - Math.round(s.rating || 0))}</span>
                  <span className="ml-1 text-gray-400">{s.rating ? parseFloat(s.rating).toFixed(1) : 'N/A'}</span>
                </td>
              </tr>
            ))}
            {stores.length === 0 && (
              <tr><td colSpan="4" className="px-6 py-4 text-center text-gray-500">No stores found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center mt-6 space-x-2">
          <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-3 py-1 rounded bg-dark-700 border border-dark-500 text-gray-300 disabled:opacity-50 hover:border-neon-cyan/30 transition-all">Prev</button>
          <span className="px-3 py-1 text-gray-400">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="px-3 py-1 rounded bg-dark-700 border border-dark-500 text-gray-300 disabled:opacity-50 hover:border-neon-cyan/30 transition-all">Next</button>
        </div>
      )}
    </div>
  );
}
