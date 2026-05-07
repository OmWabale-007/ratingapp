import { useState, useEffect } from 'react';
import API from '../api';
import { validateRating } from '../utils/validation';

export default function UserStores() {
  const [stores, setStores] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [ratingModal, setRatingModal] = useState({ open: false, storeId: null, currentRating: null, newRating: 1, isModify: false });
  const [ratingError, setRatingError] = useState('');
  const [ratingSuccess, setRatingSuccess] = useState('');

  const fetchStores = async () => {
    const params = { ...filters, sortBy, sortOrder, page, limit: 10 };
    Object.keys(params).forEach(k => { if (!params[k]) delete params[k]; });
    try {
      const res = await API.get('/stores', { params });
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

  const openRatingModal = (storeId, currentRating) => {
    setRatingError('');
    setRatingSuccess('');
    if (currentRating) {
      setRatingModal({ open: true, storeId, currentRating, newRating: currentRating, isModify: true });
    } else {
      setRatingModal({ open: true, storeId, currentRating: null, newRating: 1, isModify: false });
    }
  };

  const submitRating = async () => {
    setRatingError('');
    const err = validateRating(ratingModal.newRating);
    if (err) { setRatingError(err); return; }
    try {
      if (ratingModal.isModify) {
        await API.put(`/stores/${ratingModal.storeId}/rate`, { rating: ratingModal.newRating });
        setRatingSuccess('Rating updated successfully');
      } else {
        await API.post(`/stores/${ratingModal.storeId}/rate`, { rating: ratingModal.newRating });
        setRatingSuccess('Rating submitted successfully');
      }
      fetchStores();
      setTimeout(() => setRatingModal({ open: false, storeId: null, currentRating: null, newRating: 1, isModify: false }), 1500);
    } catch (err) {
      setRatingError(err.response?.data?.message || 'Failed to submit rating');
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return '↕';
    return sortOrder === 'ASC' ? '↑' : '↓';
  };

  const totalPages = Math.ceil(total / 10);

  const renderStars = (rating) => {
    if (!rating) return <span className="text-gray-500">No ratings yet</span>;
    const num = Math.round(parseFloat(rating));
    return (
      <span>
        <span className="text-yellow-400" style={{textShadow: '0 0 5px rgba(255,200,0,0.3)'}}>{'★'.repeat(num)}{'☆'.repeat(5 - num)}</span>
        <span className="ml-1 text-gray-400">{rating}</span>
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 page-enter">
      <h1 className="text-3xl font-bold text-neon-cyan mb-6" style={{textShadow: '0 0 15px rgba(0,240,255,0.4)'}}>Stores</h1>

      <form onSubmit={handleFilter} className="bg-dark-800 border border-neon-blue/20 p-4 rounded-xl shadow-lg shadow-neon-blue/5 mb-6 neon-card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input placeholder="Search by Name" value={filters.name} onChange={e => setFilters({...filters, name: e.target.value})} className="px-3 py-2 bg-dark-700 border border-dark-500 text-gray-200 rounded-lg neon-input outline-none" />
          <input placeholder="Search by Address" value={filters.address} onChange={e => setFilters({...filters, address: e.target.value})} className="px-3 py-2 bg-dark-700 border border-dark-500 text-gray-200 rounded-lg neon-input outline-none" />
          <button type="submit" className="bg-neon-blue/80 hover:bg-neon-blue text-white px-4 py-2 rounded-lg font-medium neon-btn-cyan transition-all duration-300">Search</button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stores.map((s, i) => (
          <div key={s.id} className="animate-fade-in-up bg-dark-800 border border-neon-blue/20 rounded-xl shadow-lg shadow-neon-blue/5 p-6 neon-card" style={{animationDelay: `${i * 0.1}s`}}>
            <h3 className="text-lg font-bold text-neon-cyan mb-2" style={{textShadow: '0 0 8px rgba(0,240,255,0.3)'}}>{s.name}</h3>
            <p className="text-sm text-gray-400 mb-1">{s.address}</p>
            <div className="mb-3">
              <span className="text-sm text-gray-500">Overall Rating: </span>
              {renderStars(s.overall_rating)}
            </div>
            <div className="mb-4">
              <span className="text-sm text-gray-500">Your Rating: </span>
              {s.user_rating ? (
                <span className="text-yellow-400" style={{textShadow: '0 0 5px rgba(255,200,0,0.3)'}}>{'★'.repeat(s.user_rating)}{'☆'.repeat(5 - s.user_rating)} ({s.user_rating})</span>
              ) : (
                <span className="text-gray-500">Not rated</span>
              )}
            </div>
            <button
              onClick={() => openRatingModal(s.id, s.user_rating)}
              className={`w-full py-2 rounded-lg font-medium transition-all duration-300 ${s.user_rating ? 'bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 border border-yellow-500/30 neon-btn-green' : 'bg-neon-blue/80 hover:bg-neon-blue text-white neon-btn-cyan'}`}
            >
              {s.user_rating ? 'Modify Rating' : 'Submit Rating'}
            </button>
          </div>
        ))}
        {stores.length === 0 && (
          <div className="col-span-3 text-center text-gray-500 py-10">No stores found</div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center mt-6 space-x-2">
          <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-3 py-1 rounded bg-dark-700 border border-dark-500 text-gray-300 disabled:opacity-50 hover:border-neon-cyan/30 transition-all">Prev</button>
          <span className="px-3 py-1 text-gray-400">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="px-3 py-1 rounded bg-dark-700 border border-dark-500 text-gray-300 disabled:opacity-50 hover:border-neon-cyan/30 transition-all">Next</button>
        </div>
      )}

      {/* Rating Modal */}
      {ratingModal.open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={() => setRatingModal({...ratingModal, open: false})}>
          <div className="animate-fade-in-up bg-dark-800 border border-neon-cyan/30 p-6 rounded-xl shadow-2xl shadow-neon-cyan/10 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-neon-cyan mb-4" style={{textShadow: '0 0 10px rgba(0,240,255,0.3)'}}>
              {ratingModal.isModify ? 'Modify Rating' : 'Submit Rating'}
            </h3>
            {ratingError && <div className="bg-red-900/30 border border-red-500/30 text-red-400 p-3 rounded-md mb-4 text-sm animate-fade-in">{ratingError}</div>}
            {ratingSuccess && <div className="bg-green-900/30 border border-green-500/30 text-green-400 p-3 rounded-md mb-4 text-sm animate-fade-in">{ratingSuccess}</div>}
            <div className="flex items-center justify-center space-x-2 mb-6">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onClick={() => setRatingModal({...ratingModal, newRating: star})}
                  className={`text-3xl transition-all duration-200 ${star <= ratingModal.newRating ? 'text-yellow-400 scale-110' : 'text-gray-600 hover:text-gray-400'}`}
                  style={star <= ratingModal.newRating ? {textShadow: '0 0 10px rgba(255,200,0,0.5)'} : {}}
                >
                  ★
                </button>
              ))}
            </div>
            <p className="text-center text-gray-400 mb-4">Selected: <span className="text-neon-cyan font-bold">{ratingModal.newRating}</span> / 5</p>
            <div className="flex space-x-3">
              <button onClick={submitRating} className="flex-1 bg-neon-blue/80 hover:bg-neon-blue text-white py-2 rounded-lg font-medium neon-btn-cyan transition-all duration-300">
                {ratingModal.isModify ? 'Update' : 'Submit'}
              </button>
              <button onClick={() => setRatingModal({...ratingModal, open: false})} className="flex-1 bg-dark-600 hover:bg-dark-500 text-gray-300 border border-dark-500 py-2 rounded-lg font-medium transition-all duration-300">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
