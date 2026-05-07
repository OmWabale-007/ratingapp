import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    const params = { ...filters, sortBy, sortOrder, page, limit: 10 };
    Object.keys(params).forEach(k => { if (!params[k]) delete params[k]; });
    try {
      const res = await API.get('/admin/users', { params });
      setUsers(res.data.users);
      setTotal(res.data.total);
    } catch {}
  };

  useEffect(() => { fetchUsers(); }, [page, sortBy, sortOrder]);

  const handleFilter = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setSortOrder('ASC');
    }
  };

  const viewUserDetails = async (id) => {
    try {
      const res = await API.get(`/admin/users/${id}`);
      setSelectedUser(res.data);
    } catch {}
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return '↕';
    return sortOrder === 'ASC' ? '↑' : '↓';
  };

  const totalPages = Math.ceil(total / 10);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 page-enter">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-neon-cyan" style={{textShadow: '0 0 15px rgba(0,240,255,0.4)'}}>Users</h1>
        <Link to="/admin/add-user" className="bg-neon-blue/80 hover:bg-neon-blue text-white px-4 py-2 rounded-lg font-medium neon-btn-cyan transition-all duration-300">
          Add User
        </Link>
      </div>

      {/* Filters */}
      <form onSubmit={handleFilter} className="bg-dark-800 border border-neon-blue/20 p-4 rounded-xl shadow-lg shadow-neon-blue/5 mb-6 neon-card">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <input placeholder="Filter by Name" value={filters.name} onChange={e => setFilters({...filters, name: e.target.value})} className="px-3 py-2 bg-dark-700 border border-dark-500 text-gray-200 rounded-lg neon-input outline-none" />
          <input placeholder="Filter by Email" value={filters.email} onChange={e => setFilters({...filters, email: e.target.value})} className="px-3 py-2 bg-dark-700 border border-dark-500 text-gray-200 rounded-lg neon-input outline-none" />
          <input placeholder="Filter by Address" value={filters.address} onChange={e => setFilters({...filters, address: e.target.value})} className="px-3 py-2 bg-dark-700 border border-dark-500 text-gray-200 rounded-lg neon-input outline-none" />
          <select value={filters.role} onChange={e => setFilters({...filters, role: e.target.value})} className="px-3 py-2 bg-dark-700 border border-dark-500 text-gray-200 rounded-lg neon-input outline-none">
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="store_owner">Store Owner</option>
          </select>
          <button type="submit" className="bg-neon-blue/80 hover:bg-neon-blue text-white px-4 py-2 rounded-lg font-medium neon-btn-cyan transition-all duration-300">Apply</button>
        </div>
      </form>

      {/* Table */}
      <div className="bg-dark-800 border border-neon-blue/20 rounded-xl shadow-lg shadow-neon-blue/5 overflow-hidden neon-card">
        <table className="w-full">
          <thead className="bg-dark-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-neon-cyan uppercase tracking-wider cursor-pointer hover:text-neon-pink transition-colors" onClick={() => handleSort('name')}>Name {getSortIcon('name')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-neon-cyan uppercase tracking-wider cursor-pointer hover:text-neon-pink transition-colors" onClick={() => handleSort('email')}>Email {getSortIcon('email')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-neon-cyan uppercase tracking-wider cursor-pointer hover:text-neon-pink transition-colors" onClick={() => handleSort('address')}>Address {getSortIcon('address')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-neon-cyan uppercase tracking-wider cursor-pointer hover:text-neon-pink transition-colors" onClick={() => handleSort('role')}>Role {getSortIcon('role')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-neon-cyan uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-600">
            {users.map(u => (
              <tr key={u.id} className="table-row-glow">
                <td className="px-6 py-4 text-sm text-gray-200">{u.name}</td>
                <td className="px-6 py-4 text-sm text-gray-400">{u.email}</td>
                <td className="px-6 py-4 text-sm text-gray-400">{u.address}</td>
                <td className="px-6 py-4"><span className="px-2 py-1 text-xs font-medium rounded-full bg-neon-purple/20 text-neon-purple border border-neon-purple/30">{u.role}</span></td>
                <td className="px-6 py-4">
                  <button onClick={() => viewUserDetails(u.id)} className="text-neon-cyan hover:text-neon-pink text-sm font-medium transition-colors duration-300">View Details</button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">No users found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-6 space-x-2">
          <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-3 py-1 rounded bg-dark-700 border border-dark-500 text-gray-300 disabled:opacity-50 hover:border-neon-cyan/30 transition-all">Prev</button>
          <span className="px-3 py-1 text-gray-400">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="px-3 py-1 rounded bg-dark-700 border border-dark-500 text-gray-300 disabled:opacity-50 hover:border-neon-cyan/30 transition-all">Next</button>
        </div>
      )}

      {/* User Detail Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={() => setSelectedUser(null)}>
          <div className="animate-fade-in-up bg-dark-800 border border-neon-cyan/30 p-6 rounded-xl shadow-2xl shadow-neon-cyan/10 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-neon-cyan mb-4" style={{textShadow: '0 0 10px rgba(0,240,255,0.3)'}}>User Details</h3>
            <div className="space-y-2">
              <p><span className="font-medium text-gray-400">Name:</span> <span className="text-gray-200">{selectedUser.name}</span></p>
              <p><span className="font-medium text-gray-400">Email:</span> <span className="text-gray-200">{selectedUser.email}</span></p>
              <p><span className="font-medium text-gray-400">Address:</span> <span className="text-gray-200">{selectedUser.address}</span></p>
              <p><span className="font-medium text-gray-400">Role:</span> <span className="text-neon-purple">{selectedUser.role}</span></p>
              {selectedUser.role === 'store_owner' && selectedUser.stores && (
                <div className="mt-4">
                  <h4 className="font-medium text-gray-400 mb-2">Stores & Ratings:</h4>
                  {selectedUser.stores.map(s => (
                    <div key={s.store_id} className="bg-dark-700 border border-dark-500 p-2 rounded mb-1">
                      <span className="font-medium text-neon-cyan">{s.store_name}</span> - Avg Rating: <span className="text-yellow-400">{s.avg_rating || 'N/A'}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button onClick={() => setSelectedUser(null)} className="mt-4 w-full bg-neon-blue/80 hover:bg-neon-blue text-white py-2 rounded-lg font-medium neon-btn-cyan transition-all duration-300">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
