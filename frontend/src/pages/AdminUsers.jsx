import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Plus, UserPlus, Filter, ChevronDown, ArrowUpDown } from 'lucide-react';
import api from '../api/axios';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, setSort] = useState({ field: 'createdAt', order: 'DESC' });
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
      if (sort.field) { params.append('sortBy', sort.field); params.append('sortOrder', sort.order); }
      const res = await api.get(`/admin/users?${params}`);
      setUsers(res.data.users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [sort]);

  const handleFilter = (e) => { e.preventDefault(); fetchUsers(); };

  const handleSort = (field) => {
    setSort(prev => ({ field, order: prev.field === field && prev.order === 'ASC' ? 'DESC' : 'ASC' }));
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      const res = await api.post('/admin/users', newUser);
      setSuccess(`User "${res.data.user.name}" created successfully.`);
      setShowAddForm(false);
      setNewUser({ name: '', email: '', password: '', address: '', role: 'user' });
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user.');
    }
  };

  const roleBadge = (role) => {
    const styles = {
      admin: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300',
      user: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
      store_owner: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
    };
    return styles[role] || 'bg-gray-100 text-gray-700';
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold gradient-text">User Management</h1>
          <p className="text-gray-400 mt-1 text-sm">Manage all users across the platform</p>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setShowAddForm(!showAddForm)}
          className="btn-gradient flex items-center gap-2 px-5 py-2.5 self-start"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAddForm ? 'Cancel' : 'Add User'}
        </motion.button>
      </div>

      {error && <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 px-4 py-3 rounded-xl text-sm mb-4">{error}</motion.div>}
      {success && <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-4 py-3 rounded-xl text-sm mb-4">{success}</motion.div>}

      <AnimatePresence>
        {showAddForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-indigo-100 dark:bg-indigo-500/20 rounded-xl"><UserPlus className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /></div>
                <h2 className="text-lg font-semibold">Add New User</h2>
              </div>
              <form onSubmit={handleAddUser} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Name (20-60 chars)</label>
                    <input type="text" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} required minLength={20} maxLength={60} className="input-modern" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
                    <input type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} required className="input-modern" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password</label>
                    <input type="password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} required placeholder="8-16 chars, uppercase, special" className="input-modern" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Role</label>
                    <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="input-modern">
                      <option value="user">Normal User</option>
                      <option value="admin">Admin</option>
                      <option value="store_owner">Store Owner</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Address (max 400 chars)</label>
                  <textarea value={newUser.address} onChange={(e) => setNewUser({ ...newUser, address: e.target.value })} required rows={2} className="input-modern resize-none" />
                </div>
                <motion.button type="submit" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="btn-gradient">Create User</motion.button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 sm:p-6 mb-6"
      >
        <form onSubmit={handleFilter} className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[140px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Name..." value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} className="input-modern pl-10 py-2.5 text-sm" />
          </div>
          <div className="relative flex-1 min-w-[140px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Email..." value={filters.email} onChange={(e) => setFilters({ ...filters, email: e.target.value })} className="input-modern pl-10 py-2.5 text-sm" />
          </div>
          <div className="relative flex-1 min-w-[140px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Address..." value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} className="input-modern pl-10 py-2.5 text-sm" />
          </div>
          <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })} className="input-modern py-2.5 text-sm min-w-[130px]">
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="store_owner">Store Owner</option>
          </select>
          <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-gradient py-2.5 px-5 text-sm">Search</motion.button>
          <button type="button" onClick={() => { setFilters({ name: '', email: '', address: '', role: '' }); setTimeout(fetchUsers, 0); }}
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
                  {['name', 'email', 'address', 'role'].map(f => (
                    <th key={f} onClick={() => handleSort(f)} className="cursor-pointer">
                      <div className="flex items-center gap-2">
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                        <ArrowUpDown className="w-3.5 h-3.5 opacity-50" />
                      </div>
                    </th>
                  ))}
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-12 text-gray-400">No users found.</td></tr>
                ) : (
                  users.map((u, i) => (
                    <motion.tr key={u.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                    >
                      <td className="font-medium">{u.name}</td>
                      <td className="text-gray-500 dark:text-gray-400">{u.email}</td>
                      <td className="text-gray-500 dark:text-gray-400 max-w-[200px] truncate">{u.address}</td>
                      <td><span className={`badge-modern ${roleBadge(u.role)}`}>{u.role.replace('_', ' ')}</span></td>
                      <td>{u.role === 'store_owner' ? <span className="font-semibold text-amber-500">{u.rating}</span> : <span className="text-gray-300">-</span>}</td>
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
