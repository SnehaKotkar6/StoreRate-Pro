import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, MapPin, Shield, Lock, Eye, EyeOff, Key, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updatePassword } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setMessage('');
    if (!/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,16}$/.test(form.newPassword)) {
      setError('Password must be 8-16 characters with at least one uppercase letter and one special character.');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await updatePassword(form.currentPassword, form.newPassword);
      setMessage('Password updated successfully.');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  const roleColors = {
    admin: 'from-purple-500 to-pink-500',
    user: 'from-blue-500 to-cyan-500',
    store_owner: 'from-amber-500 to-orange-500'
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
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold gradient-text">My Profile</h1>
        <p className="text-gray-400 mt-1 text-sm">Manage your account settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1"
        >
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            {/* Banner */}
            <div className={`h-24 bg-gradient-to-br ${roleColors[user.role] || 'from-gray-500 to-gray-600'}`} />
            <div className="px-6 pb-6 -mt-12">
              <div className={`w-24 h-24 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-xl border-4 border-white dark:border-gray-800 bg-gradient-to-br ${roleColors[user.role] || 'from-gray-500 to-gray-600'}`}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-4">{user.name}</h2>
              <div className="flex items-center gap-2 mt-2 text-sm text-gray-500 dark:text-gray-400">
                <Mail className="w-4 h-4" />
                {user.email}
              </div>
              <div className="flex items-start gap-2 mt-2 text-sm text-gray-500 dark:text-gray-400">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{user.address}</span>
              </div>
              <div className="flex items-center gap-2 mt-4">
                <Shield className="w-4 h-4 text-gray-400" />
                <span className={`badge-modern ${roleBadge(user.role)}`}>{user.role.replace('_', ' ')}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Password Update */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-indigo-100 dark:bg-indigo-500/20 rounded-xl">
                <Key className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Update Password</h2>
            </div>

            {message && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-4 py-3 rounded-xl text-sm mb-6 flex items-center gap-2"
              ><Save className="w-4 h-4" /> {message}</motion.div>
            )}
            {error && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 px-4 py-3 rounded-xl text-sm mb-6"
              >{error}</motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 max-w-xl">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type={showPw.current ? 'text' : 'password'} value={form.currentPassword}
                    onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} required
                    className="input-modern pl-11 pr-11" placeholder="Enter current password"
                  />
                  <button type="button" onClick={() => setShowPw({ ...showPw, current: !showPw.current })}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  >{showPw.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type={showPw.new ? 'text' : 'password'} value={form.newPassword}
                      onChange={(e) => setForm({ ...form, newPassword: e.target.value })} required
                      className="input-modern pl-11 pr-11" placeholder="8-16 chars, uppercase, special"
                    />
                    <button type="button" onClick={() => setShowPw({ ...showPw, new: !showPw.new })}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    >{showPw.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type={showPw.confirm ? 'text' : 'password'} value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required
                      className="input-modern pl-11 pr-11" placeholder="Confirm new password"
                    />
                    <button type="button" onClick={() => setShowPw({ ...showPw, confirm: !showPw.confirm })}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    >{showPw.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                  </div>
                </div>
              </div>

              <motion.button type="submit" disabled={loading}
                whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                className="btn-gradient flex items-center gap-2 px-6 py-2.5"
              >
                {loading ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                    <svg className="w-5 h-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                  </motion.div>
                ) : (
                  <>Update Password</>
                )}
              </motion.button>
            </form>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
