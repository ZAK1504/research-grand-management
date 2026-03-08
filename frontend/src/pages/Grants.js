import React, { useState, useEffect } from 'react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import SearchBar from '../components/SearchBar';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiX } from 'react-icons/fi';

export default function Grants() {
  const [grants, setGrants] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    project: '', funding_agency: '', amount: '', start_date: '', end_date: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchGrants = (search = '') => {
    setLoading(true);
    const params = search ? { search } : {};
    api.get('/grants/', { params })
      .then((res) => setGrants(res.data.results || res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchGrants();
    api.get('/projects/')
      .then((res) => setProjects(res.data.results || res.data))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/grants/', {
        ...form,
        project: parseInt(form.project),
        amount: parseFloat(form.amount),
      });
      toast.success('Grant added!');
      setShowForm(false);
      setForm({ project: '', funding_agency: '', amount: '', start_date: '', end_date: '' });
      fetchGrants();
    } catch {
      toast.error('Failed to add grant');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-display font-bold gradient-text">Grants</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-gradient inline-flex items-center gap-2 px-5 py-2.5 text-sm">
          {showForm ? <FiX /> : <FiPlus />} {showForm ? 'Close' : 'Add Grant'}
        </button>
      </motion.div>

      <AnimatePresence>
        {showForm && (
          <motion.form onSubmit={handleSubmit}
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="glass-card p-6 space-y-4 overflow-hidden">
            <h3 className="text-base font-display font-semibold text-white">Add New Grant</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Project *</label>
                <select value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })}
                  className="glass-select w-full px-4 py-2.5 text-sm" required>
                  <option value="">Select project</option>
                  {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Funding Agency *</label>
                <input type="text" value={form.funding_agency} onChange={(e) => setForm({ ...form, funding_agency: e.target.value })}
                  className="glass-input w-full px-4 py-2.5 text-sm" required />
              </div>
              <div>
                <label className="form-label">Amount (USD) *</label>
                <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  min="0" step="0.01" className="glass-input w-full px-4 py-2.5 text-sm" required />
              </div>
              <div>
                <label className="form-label">Start Date *</label>
                <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  className="glass-input w-full px-4 py-2.5 text-sm" required />
              </div>
              <div>
                <label className="form-label">End Date *</label>
                <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  className="glass-input w-full px-4 py-2.5 text-sm" required />
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button type="submit" disabled={submitting} className="btn-gradient px-6 py-2.5 text-sm disabled:opacity-50">
                {submitting ? 'Adding...' : 'Add Grant'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost px-6 py-2.5 text-sm">Cancel</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <SearchBar onSearch={fetchGrants} placeholder="Search grants..." />

      {loading ? <LoadingSpinner /> : grants.length === 0 ? (
        <div className="empty-state"><p className="text-slate-500">No grants found.</p></div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-table">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Funding Agency</th>
                  <th>Project</th>
                  <th>Amount</th>
                  <th>Start</th>
                  <th>End</th>
                </tr>
              </thead>
              <tbody>
                {grants.map((g) => (
                  <tr key={g.id}>
                    <td className="font-medium text-white">{g.funding_agency}</td>
                    <td className="text-slate-400">{g.project_title}</td>
                    <td className="text-emerald-400 font-mono text-xs">${Number(g.amount).toLocaleString()}</td>
                    <td className="text-slate-500 text-xs">{g.start_date}</td>
                    <td className="text-slate-500 text-xs">{g.end_date}</td>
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
