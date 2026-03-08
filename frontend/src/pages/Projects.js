import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import SearchBar from '../components/SearchBar';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiEye, FiX } from 'react-icons/fi';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [proposals, setProposals] = useState([]);
  const [form, setForm] = useState({
    title: '', proposal: '', start_date: '', end_date: '', status: 'not_started',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchProjects = (search = '') => {
    setLoading(true);
    const params = search ? { search } : {};
    api.get('/projects/', { params })
      .then((res) => setProjects(res.data.results || res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProjects();
    api.get('/proposals/', { params: { status: 'approved' } })
      .then((res) => setProposals(res.data.results || res.data))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/projects/', {
        ...form,
        proposal: parseInt(form.proposal),
      });
      toast.success('Project created!');
      setShowForm(false);
      setForm({ title: '', proposal: '', start_date: '', end_date: '', status: 'not_started' });
      fetchProjects();
    } catch {
      toast.error('Failed to create project');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <h1 className="text-2xl font-display font-bold gradient-text">Projects</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-gradient inline-flex items-center gap-2 px-5 py-2.5 text-sm"
        >
          {showForm ? <FiX /> : <FiPlus />} {showForm ? 'Close' : 'New Project'}
        </button>
      </motion.div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card p-6 space-y-4 overflow-hidden"
          >
            <h3 className="text-base font-display font-semibold text-white">Create New Project</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Title *</label>
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="glass-input w-full px-4 py-2.5 text-sm" required />
              </div>
              <div>
                <label className="form-label">Approved Proposal *</label>
                <select value={form.proposal} onChange={(e) => setForm({ ...form, proposal: e.target.value })}
                  className="glass-select w-full px-4 py-2.5 text-sm" required>
                  <option value="">Select proposal</option>
                  {proposals.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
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
                {submitting ? 'Creating...' : 'Create Project'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost px-6 py-2.5 text-sm">Cancel</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <SearchBar onSearch={fetchProjects} placeholder="Search projects..." />

      {loading ? <LoadingSpinner /> : projects.length === 0 ? (
        <div className="empty-state">
          <p className="text-slate-500">No projects found.</p>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-table">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Proposal</th>
                  <th>Status</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id}>
                    <td className="font-medium text-white">{p.title}</td>
                    <td className="text-slate-400">{p.proposal_title}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td className="text-slate-500 text-xs">{p.start_date}</td>
                    <td className="text-slate-500 text-xs">{p.end_date}</td>
                    <td>
                      <Link to={`/projects/${p.id}`} className="inline-flex items-center gap-1.5 text-brand-400 hover:text-brand-300 transition-colors font-medium text-xs">
                        <FiEye /> View
                      </Link>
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
