import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { motion } from 'framer-motion';

export default function Users() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }
    api.get('/auth/users/')
      .then((res) => setUsers(res.data.results || res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;

  const roleBadge = (role) => {
    const styles = role === 'admin'
      ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
      : 'bg-brand-500/10 text-brand-400 border-brand-500/20';
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium border ${styles}`}>
        {role}
      </span>
    );
  };

  const statusBadge = (active) => {
    const styles = active
      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
      : 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-medium border ${styles}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-400' : 'bg-rose-400'}`} />
        {active ? 'Active' : 'Inactive'}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-display font-bold gradient-text">All Users</motion.h1>

      {loading ? <LoadingSpinner /> : users.length === 0 ? (
        <div className="empty-state"><p className="text-slate-500">No users found.</p></div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-table">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="font-medium text-white">{u.name}</td>
                    <td className="text-slate-400">{u.email}</td>
                    <td className="text-slate-400">{u.department || '—'}</td>
                    <td>{roleBadge(u.role)}</td>
                    <td>{statusBadge(u.is_active)}</td>
                    <td className="text-slate-500 text-xs font-mono">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
