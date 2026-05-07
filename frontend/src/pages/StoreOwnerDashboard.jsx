import { useState, useEffect } from 'react';
import API from '../api';

export default function StoreOwnerDashboard() {
  const [stores, setStores] = useState([]);

  useEffect(() => {
    API.get('/store-owner/dashboard')
      .then(res => setStores(res.data.stores))
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 page-enter">
      <h1 className="text-3xl font-bold text-neon-cyan mb-8" style={{textShadow: '0 0 15px rgba(0,240,255,0.4)'}}>Store Owner Dashboard</h1>

      {stores.length === 0 && (
        <div className="bg-dark-800 border border-neon-blue/20 rounded-xl shadow-lg p-8 text-center text-gray-500 neon-card">
          No stores assigned to you yet.
        </div>
      )}

      <div className="space-y-8">
        {stores.map((store, i) => (
          <div key={store.id} className="animate-fade-in-up bg-dark-800 border border-neon-blue/20 rounded-xl shadow-lg shadow-neon-blue/5 overflow-hidden neon-card" style={{animationDelay: `${i * 0.15}s`}}>
            <div className="bg-dark-700 p-6 border-b border-neon-blue/10">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-neon-cyan" style={{textShadow: '0 0 10px rgba(0,240,255,0.3)'}}>{store.name}</h2>
                  <p className="text-sm text-gray-400 mt-1">Average Rating:
                    <span className="ml-2 text-yellow-400 text-lg" style={{textShadow: '0 0 8px rgba(255,200,0,0.4)'}}>{'★'.repeat(Math.round(store.avg_rating || 0))}{'☆'.repeat(5 - Math.round(store.avg_rating || 0))}</span>
                    <span className="ml-2 text-neon-purple font-semibold" style={{textShadow: '0 0 8px rgba(176,38,255,0.3)'}}>{store.avg_rating || 'N/A'}</span>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-bold text-neon-cyan" style={{textShadow: '0 0 20px rgba(0,240,255,0.5)'}}>{store.avg_rating || '—'}</span>
                  <p className="text-xs text-gray-500">out of 5</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-400 mb-4">Users who rated this store</h3>
              {store.raters && store.raters.length > 0 ? (
                <table className="w-full">
                  <thead className="bg-dark-700">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-neon-cyan uppercase">User Name</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-neon-cyan uppercase">Email</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-neon-cyan uppercase">Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-600">
                    {store.raters.map(rater => (
                      <tr key={rater.user_id} className="table-row-glow">
                        <td className="px-4 py-3 text-sm text-gray-200">{rater.user_name}</td>
                        <td className="px-4 py-3 text-sm text-gray-400">{rater.user_email}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className="text-yellow-400" style={{textShadow: '0 0 5px rgba(255,200,0,0.3)'}}>{'★'.repeat(rater.rating)}{'☆'.repeat(5 - rater.rating)}</span>
                          <span className="ml-1 text-gray-400">({rater.rating})</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-gray-500 text-sm">No ratings yet for this store.</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
