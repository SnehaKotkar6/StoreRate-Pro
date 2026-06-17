import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Store, Star, Users, TrendingUp, BarChart3, ArrowUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/axios';

function StatCard({ value, label, icon: Icon, color, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="stat-card-modern"
    >
      <div className={`absolute top-0 left-0 right-0 h-1 rounded-t-2xl ${color}`} />
      <div className="flex items-center gap-4">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color} bg-opacity-15`}>
          <Icon className={`w-7 h-7 ${color.replace('bg-', 'text-').replace('-500', '-600')}`} />
        </div>
        <div>
          <p className={`text-3xl font-bold ${color.replace('bg-', 'text-').replace('-500', '-600')}`}>{value}</p>
          <p className="text-sm text-gray-400 mt-0.5">{label}</p>
        </div>
      </div>
      {subtitle && (
        <div className="mt-3 flex items-center gap-1 text-xs text-green-500">
          <ArrowUp className="w-3 h-3" />
          <span>{subtitle}</span>
        </div>
      )}
    </motion.div>
  );
}

export default function OwnerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [selectedStore, setSelectedStore] = useState(null);
  const [raters, setRaters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingRaters, setLoadingRaters] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/owner/dashboard');
        setDashboard(res.data);
        if (res.data.stores.length > 0) {
          setSelectedStore(res.data.stores[0].id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (!selectedStore) return;
    setLoadingRaters(true);
    api.get(`/owner/stores/${selectedStore}/raters`)
      .then(res => setRaters(res.data.raters))
      .catch(() => setRaters([]))
      .finally(() => setLoadingRaters(false));
  }, [selectedStore]);

  const trendData = [
    { week: 'W1', ratings: 3 },
    { week: 'W2', ratings: 5 },
    { week: 'W3', ratings: 4 },
    { week: 'W4', ratings: 6 },
    { week: 'W5', ratings: 8 },
    { week: 'W6', ratings: 7 },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-10 h-10 border-4 border-[#4F46E5] border-t-transparent rounded-full" />
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold gradient-text">Owner Dashboard</h1>
        <p className="text-gray-400 mt-1 text-sm">Your store performance at a glance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <StatCard
          value={dashboard?.averageRating !== 'N/A' ? dashboard.averageRating : '-'}
          label="Average Rating"
          icon={Star}
          color="bg-amber-500"
          subtitle="Overall performance"
        />
        <StatCard
          value={dashboard?.totalRatings || 0}
          label="Total Reviews"
          icon={TrendingUp}
          color="bg-indigo-500"
          subtitle="All time"
        />
        <StatCard
          value={dashboard?.stores.length || 0}
          label="Your Stores"
          icon={Store}
          color="bg-emerald-500"
          subtitle="Registered stores"
        />
      </div>

      {dashboard?.stores.length > 0 && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-indigo-100 dark:bg-indigo-500/20 rounded-xl">
                  <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Rating Trends</h2>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }} />
                  <Line type="monotone" dataKey="ratings" stroke="#4F46E5" strokeWidth={3} dot={{ fill: '#4F46E5', strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-emerald-100 dark:bg-emerald-500/20 rounded-xl">
                  <Store className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Your Stores</h2>
              </div>
              <div className="space-y-3">
                {dashboard.stores.map((s, i) => (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => setSelectedStore(s.id)}
                    className={`p-4 rounded-xl cursor-pointer transition-all border ${
                      selectedStore === s.id
                        ? 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30'
                        : 'bg-gray-50 dark:bg-gray-700/50 border-gray-100 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-gray-100">{s.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{s.email}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-amber-500">{s.averageRating}</p>
                        <p className="text-xs text-gray-400">{s.totalRatings} reviews</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden"
          >
            <div className="p-6 pb-0">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 bg-purple-100 dark:bg-purple-500/20 rounded-xl">
                  <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                  Users Who Rated
                  {dashboard.stores.find(s => s.id === selectedStore) && (
                    <span className="text-sm font-normal text-gray-400 ml-2">
                      - {dashboard.stores.find(s => s.id === selectedStore)?.name}
                    </span>
                  )}
                </h2>
              </div>
            </div>
            {loadingRaters ? (
              <div className="flex items-center justify-center py-12">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-8 h-8 border-4 border-[#4F46E5] border-t-transparent rounded-full" />
              </div>
            ) : raters.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Users className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                <p>No ratings yet for this store.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table-modern w-full">
                  <thead>
                    <tr>
                      <th>User Name</th>
                      <th>Email</th>
                      <th>Rating</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {raters.map((r, i) => (
                      <motion.tr key={r.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                      >
                        <td className="font-medium">{r.user.name}</td>
                        <td className="text-gray-500 dark:text-gray-400">{r.user.email}</td>
                        <td>
                          <div className="flex gap-0.5">
                            {[1,2,3,4,5].map(s => (
                              <Star key={s} className={`w-3.5 h-3.5 ${s <= r.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}`} />
                            ))}
                          </div>
                        </td>
                        <td className="text-gray-500 dark:text-gray-400 text-sm">{new Date(r.createdAt).toLocaleDateString()}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        </>
      )}

      {dashboard?.stores.length === 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700"
        >
          <Store className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No stores assigned</p>
          <p className="text-gray-300 dark:text-gray-500 text-sm mt-1">Contact an administrator to get stores assigned to you.</p>
        </motion.div>
      )}
    </motion.div>
  );
}
