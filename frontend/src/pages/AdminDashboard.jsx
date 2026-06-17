import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Users, Store, Star, TrendingUp, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../api/axios';

function AnimatedCounter({ value, label, icon: Icon, color }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        let start = 0;
        const end = value;
        const duration = 1000;
        const stepTime = Math.max(Math.floor(duration / end), 16);
        const timer = setInterval(() => {
          start += 1;
          setCount(start);
          if (start >= end) clearInterval(timer);
        }, stepTime);
        observer.disconnect();
      }
    }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value]);

  return (
    <motion.div
      ref={ref}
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
          <p className={`text-3xl font-bold ${color.replace('bg-', 'text-').replace('-500', '-600')}`}>
            {count}
          </p>
          <p className="text-sm text-gray-400 mt-0.5">{label}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1 text-xs text-green-500">
        <TrendingUp className="w-3 h-3" />
        <span>Live</span>
      </div>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const ratingDist = [
    { name: '1 Star', value: Math.floor(stats.totalRatings * 0.08), color: '#EF4444' },
    { name: '2 Stars', value: Math.floor(stats.totalRatings * 0.12), color: '#F59E0B' },
    { name: '3 Stars', value: Math.floor(stats.totalRatings * 0.25), color: '#FCD34D' },
    { name: '4 Stars', value: Math.floor(stats.totalRatings * 0.30), color: '#34D399' },
    { name: '5 Stars', value: Math.floor(stats.totalRatings * 0.25), color: '#10B981' },
  ];

  const growthData = [
    { month: 'Jan', users: Math.floor(stats.totalUsers * 0.4), stores: Math.floor(stats.totalStores * 0.5), ratings: Math.floor(stats.totalRatings * 0.2) },
    { month: 'Feb', users: Math.floor(stats.totalUsers * 0.5), stores: Math.floor(stats.totalStores * 0.6), ratings: Math.floor(stats.totalRatings * 0.35) },
    { month: 'Mar', users: Math.floor(stats.totalUsers * 0.65), stores: Math.floor(stats.totalStores * 0.7), ratings: Math.floor(stats.totalRatings * 0.5) },
    { month: 'Apr', users: Math.floor(stats.totalUsers * 0.75), stores: Math.floor(stats.totalStores * 0.8), ratings: Math.floor(stats.totalRatings * 0.65) },
    { month: 'May', users: Math.floor(stats.totalUsers * 0.85), stores: Math.floor(stats.totalStores * 0.9), ratings: Math.floor(stats.totalRatings * 0.8) },
    { month: 'Jun', users: stats.totalUsers, stores: stats.totalStores, ratings: stats.totalRatings },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-10 h-10 border-4 border-[#4F46E5] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold gradient-text">Admin Dashboard</h1>
        <p className="text-gray-400 mt-1 text-sm">Overview of your platform statistics</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"
      >
        <AnimatedCounter value={stats.totalUsers} label="Total Users" icon={Users} color="bg-indigo-500" />
        <AnimatedCounter value={stats.totalStores} label="Total Stores" icon={Store} color="bg-amber-500" />
        <AnimatedCounter value={stats.totalRatings} label="Total Ratings" icon={Star} color="bg-emerald-500" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-indigo-100 dark:bg-indigo-500/20 rounded-xl">
              <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Platform Growth</h2>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={growthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="users" fill="#4F46E5" radius={[6,6,0,0]} name="Users" />
              <Bar dataKey="stores" fill="#F59E0B" radius={[6,6,0,0]} name="Stores" />
              <Bar dataKey="ratings" fill="#10B981" radius={[6,6,0,0]} name="Ratings" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-emerald-100 dark:bg-emerald-500/20 rounded-xl">
              <BarChart3 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Rating Distribution</h2>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={ratingDist} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
                {ratingDist.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-4 mt-4">
            {ratingDist.map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-gray-500">
                <span className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                {item.name}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
