import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, X, Store, Building2, Filter, ArrowUpDown } from 'lucide-react';
import api from '../api/axios';

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sort, setSort] = useState({ field: 'createdAt', order: 'DESC' });
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStore, setNewStore] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
      if (sort.field) { params.append('sortBy', sort.field); params.append('sortOrder', sort.order); }
      const res = await api.get(`/admin/stores?${params}`);
      setStores(res.data.stores);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStores(); }, [sort]);

  useEffect(() => {
    api.get('/admin/users?role=store_owner&sortBy=name').then(r => setUsers(r.data.users)).catch(() => {});
  }, []);

  const handleFilter = (e) => { e.preventDefault(); fetchStores(); };

  const handleSort = (field) => {
    setSort(prev => ({ field, order: prev.field === field && prev.order === 'ASC' ? 'DESC' : 'ASC' }));
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      const res = await api.post('/admin/stores', { ...newStore, ownerId: newStore.ownerId || null });
      setSuccess(`Store "${res.data.store.name}" created successfully.`);
      setShowAddForm(false);
      setNewStore({ name: '', email: '', address: '', ownerId: '' });
      fetchStores();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create store.');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold gradient-text">Store Management</h1>
          <p className="text-gray-400 mt-1 text-sm">Manage all registered stores</p>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setShowAddForm(!showAddForm)}
          className="btn-gradient flex items-center gap-2 px-5 py-2.5 self-start"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAddForm ? 'Cancel' : 'Add Store'}
        </motion.button>
      </div>

      {error && <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 px-4 py-3 rounded-xl text-sm mb-4">{error}</motion.div>}
      {success && <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-4 py-3 rounded-xl text-sm mb-4">{success}</motion.div>}

      <AnimatePresence>
        {showAddForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-amber-100 dark:bg-amber-500/20 rounded-xl"><Store className="w-5 h-5 text-amber-600 dark:text-amber-400" /></div>
                <h2 className="text-lg font-semibold">Add New Store</h2>
              </div>
              <form onSubmit={handleAddStore} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Store Name</label>
                    <input type="text" value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} required className="input-modern" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
                    <input type="email" value={newStore.email} onChange={(e) => setNewStore({ ...newStore, email: e.target.value })} required className="input-modern" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Address</label>
                  <textarea value={newStore.address} onChange={(e) => setNewStore({ ...newStore, address: e.target.value })} required rows={2} className="input-modern resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Store Owner (optional)</label>
                  <select value={newStore.ownerId} onChange={(e) => setNewStore({ ...newStore, ownerId: e.target.value })} className="input-modern">
                    <option value="">No owner</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                  </select>
                </div>
                <motion.button type="submit" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="btn-gradient">Create Store</motion.button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 sm:p-6 mb-6"
      >
        <form onSubmit={handleFilter} className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[160px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Name..." value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} className="input-modern pl-10 py-2.5 text-sm" />
          </div>
          <div className="relative flex-1 min-w-[160px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Email..." value={filters.email} onChange={(e) => setFilters({ ...filters, email: e.target.value })} className="input-modern pl-10 py-2.5 text-sm" />
          </div>
          <div className="relative flex-1 min-w-[160px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Address..." value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} className="input-modern pl-10 py-2.5 text-sm" />
          </div>
          <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-gradient py-2.5 px-5 text-sm">Search</motion.button>
          <button type="button" onClick={() => { setFilters({ name: '', email: '', address: '' }); setTimeout(fetchStores, 0); }}
            className="btn-gradient-secondary py-2.5 px-5 text-sm flex items-center gap-2"
          ><Filter className="w-4 h-4" /> Clear</button>
        </form>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden"
      >
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-8 h-8 border-4 border-[#4F46E5] border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-modern w-full">
              <thead>
                <tr>
                  {['name', 'email', 'address'].map(f => (
                    <th key={f} onClick={() => handleSort(f)} className="cursor-pointer">
                      <div className="flex items-center gap-2">
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                        <ArrowUpDown className="w-3.5 h-3.5 opacity-50" />
                      </div>
                    </th>
                  ))}
                  <th>Rating</th>
                  <th>Owner</th>
                </tr>
              </thead>
              <tbody>
                {stores.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-12 text-gray-400">No stores found.</td></tr>
                ) : (
                  stores.map((s, i) => (
                    <motion.tr key={s.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                    >
                      <td className="font-medium">{s.name}</td>
                      <td className="text-gray-500 dark:text-gray-400">{s.email}</td>
                      <td className="text-gray-500 dark:text-gray-400 max-w-[200px] truncate">{s.address}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <span className="text-amber-500 font-semibold">{s.rating}</span>
                          <span className="text-xs text-gray-400">({s.totalRatings})</span>
                        </div>
                      </td>
                      <td className="text-gray-500 dark:text-gray-400">{s.owner ? s.owner.name : <span className="text-gray-300">-</span>}</td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
