import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Star, Store, MapPin, RefreshCw, ShoppingBag } from 'lucide-react';
import api from '../api/axios';

const renderStars = (rating) => {
  const r = parseFloat(rating);
  if (isNaN(r)) return null;
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} className={`w-4 h-4 ${s <= Math.round(r) ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}`} />
      ))}
    </div>
  );
};

export default function UserDashboard() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ field: 'name', order: 'ASC' });
  const [ratingForm, setRatingForm] = useState({ storeId: null, rating: 5, hover: 0 });
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
      if (sort.field) { params.append('sortBy', sort.field); params.append('sortOrder', sort.order); }
      const res = await api.get(`/user/stores?${params}`);
      setStores(res.data.stores);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStores(); }, [sort]);

  const handleFilter = (e) => { e.preventDefault(); fetchStores(); };

  const handleSubmitRating = async (storeId) => {
    if (ratingForm.rating < 1 || ratingForm.rating > 5) return;
    try {
      const store = stores.find(s => s.id === storeId);
      if (store?.userRating) {
        await api.put(`/user/ratings/${storeId}`, { rating: ratingForm.rating });
        showToast('Rating updated successfully!');
      } else {
        await api.post('/user/ratings', { storeId, rating: ratingForm.rating });
        showToast('Rating submitted successfully!');
      }
      setRatingForm({ storeId: null, rating: 5, hover: 0 });
      fetchStores();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit rating.', 'error');
    }
  };

  const bannerColors = [
    'from-indigo-500 to-purple-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
    'from-rose-500 to-pink-600',
    'from-cyan-500 to-blue-600',
    'from-violet-500 to-purple-600',
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className={`fixed top-24 right-6 z-[9999] px-5 py-3 rounded-2xl shadow-2xl text-white font-medium flex items-center gap-3 ${
              toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'
            }`}
          >
            {toast.type === 'error' ? '✕' : '✓'} {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold gradient-text">Discover Stores</h1>
        <p className="text-gray-400 mt-1 text-sm">Browse and rate stores in your area</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 sm:p-6 mb-6"
      >
        <form onSubmit={handleFilter} className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search by store name..." value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} className="input-modern pl-10 py-2.5 text-sm" />
          </div>
          <div className="relative flex-1 min-w-[200px]">
            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search by address..." value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} className="input-modern pl-10 py-2.5 text-sm" />
          </div>
          <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-gradient py-2.5 px-5 text-sm flex items-center gap-2">
            <Search className="w-4 h-4" /> Search
          </motion.button>
          <button type="button" onClick={() => { setFilters({ name: '', address: '' }); setTimeout(fetchStores, 0); }}
            className="btn-gradient-secondary py-2.5 px-5 text-sm flex items-center gap-2"
          ><RefreshCw className="w-4 h-4" /> Clear</button>
        </form>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-10 h-10 border-4 border-[#4F46E5] border-t-transparent rounded-full" />
        </div>
      ) : stores.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700"
        >
          <ShoppingBag className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No stores found</p>
          <p className="text-gray-300 dark:text-gray-500 text-sm mt-1">Try adjusting your search filters</p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {stores.map((s, i) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
                whileHover={{ y: -4 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden card-hover"
              >
                {/* Banner */}
                <div className={`h-28 bg-gradient-to-br ${bannerColors[i % bannerColors.length]} relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-black/10" />
                  <div className="absolute top-3 left-3 bg-white/20 backdrop-blur-sm rounded-xl px-3 py-1.5 text-white text-xs font-medium flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5" />
                    Store
                  </div>
                  {s.overallRating !== 'N/A' && (
                    <div className="absolute bottom-3 right-3 bg-white/20 backdrop-blur-sm rounded-xl px-3 py-1.5 text-white text-sm font-bold flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 fill-white" />
                      {s.overallRating}
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">{s.name}</h3>
                  <div className="flex items-start gap-1.5 mb-3">
                    <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{s.address}</p>
                  </div>

                  {/* Overall rating */}
                  <div className="flex items-center gap-2 mb-3">
                    {renderStars(s.overallRating)}
                    <span className="text-xs text-gray-400">({s.totalRatings} reviews)</span>
                  </div>

                  {/* User rating */}
                  <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100 dark:border-gray-700">
                    <span className="text-xs text-gray-400">Your rating:</span>
                    {s.userRating ? (
                      <div className="flex gap-0.5">
                        {[1,2,3,4,5].map(star => (
                          <Star key={star} className={`w-3.5 h-3.5 ${star <= s.userRating ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}`} />
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-300 dark:text-gray-500 italic">Not rated yet</span>
                    )}
                  </div>

                  {/* Rating action */}
                  {ratingForm.storeId === s.id ? (
                    <div className="space-y-3">
                      <div className="flex justify-center gap-1">
                        {[1,2,3,4,5].map(star => (
                          <motion.button
                            key={star}
                            type="button"
                            whileHover={{ scale: 1.15 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setRatingForm({ ...ratingForm, rating: star })}
                            onMouseEnter={() => setRatingForm({ ...ratingForm, hover: star })}
                            onMouseLeave={() => setRatingForm({ ...ratingForm, hover: 0 })}
                            className="transition-all"
                          >
                            <Star className={`w-7 h-7 transition-all ${
                              star <= (ratingForm.hover || ratingForm.rating)
                                ? 'text-amber-400 fill-amber-400 drop-shadow-lg'
                                : 'text-gray-300 dark:text-gray-600'
                            }`} />
                          </motion.button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleSubmitRating(s.id)}
                          className="flex-1 btn-gradient py-2 text-sm"
                        >
                          {s.userRating ? 'Update Rating' : 'Submit Rating'}
                        </motion.button>
                        <button onClick={() => setRatingForm({ storeId: null, rating: 5, hover: 0 })}
                          className="px-4 py-2 text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
                        >Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setRatingForm({ storeId: s.id, rating: s.userRating || 5, hover: 0 })}
                      className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all ${
                        s.userRating
                          ? 'bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20'
                          : 'btn-gradient'
                      }`}
                    >
                      {s.userRating ? 'Modify Rating' : 'Rate this Store'}
                    </motion.button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
