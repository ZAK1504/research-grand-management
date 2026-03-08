import React, { useState, useEffect } from 'react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiX } from 'react-icons/fi';

export default function Milestones() {
  const [milestones, setMilestones] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    project: '', milestone_title: '', description: '', due_date: '', status: 'pending',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchMilestones = () => {
    setLoading(true);
    api.get('/projects/milestones/')
      .then((res) => setMilestones(res.data.results || res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMilestones();
    api.get('/projects/')
      .then((res) => setProjects(res.data.results || res.data))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/projects/milestones/', {
        ...form,
        project: parseInt(form.project),
      });
      toast.success('Milestone added!');
      setShowForm(false);
      setForm({ project: '', milestone_title: '', description: '', due_date: '', status: 'pending' });
      fetchMilestones();
    } catch {
      toast.error('Failed to add milestone');
    } finally {
      setSubmitting(false);
    }
  };

  const updateMilestoneStatus = async (id, newStatus) => {
    try {
      await api.patch(`/projects/milestones/${id}/`, { status: newStatus });
      toast.success('Status updated!');
      fetchMilestones();
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-display font-bold gradient-text">Milestones</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-gradient inline-flex items-center gap-2 px-5 py-2.5 text-sm">
          {showForm ? <FiX /> : <FiPlus />} {showForm ? 'Close' : 'Add Milestone'}
        </button>
      </motion.div>

      <AnimatePresence>
        {showForm && (
          <motion.form onSubmit={handleSubmit}
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="glass-card p-6 space-y-4 overflow-hidden">
            <h3 className="text-base font-display font-semibold text-white">Add New Milestone</h3>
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
                <label className="form-label">Title *</label>
                <input type="text" value={form.milestone_title} onChange={(e) => setForm({ ...form, milestone_title: e.target.value })}
                  className="glass-input w-full px-4 py-2.5 text-sm" required />
              </div>
              <div className="md:col-span-2">
                <label className="form-label">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={2} className="glass-input w-full px-4 py-2.5 text-sm resize-none" />
              </div>
              <div>
                <label className="form-label">Due Date *</label>
                <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                  className="glass-input w-full px-4 py-2.5 text-sm" required />
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button type="submit" disabled={submitting} className="btn-gradient px-6 py-2.5 text-sm disabled:opacity-50">
                {submitting ? 'Adding...' : 'Add Milestone'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost px-6 py-2.5 text-sm">Cancel</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {loading ? <LoadingSpinner /> : milestones.length === 0 ? (
        <div className="empty-state"><p className="text-slate-500">No milestones found.</p></div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-table">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Milestone</th>
                  <th>Description</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Update</th>
                </tr>
              </thead>
              <tbody>
                {milestones.map((m) => (
                  <tr key={m.id}>
                    <td className="font-medium text-white">{m.milestone_title}</td>
                    <td className="text-slate-400 max-w-xs truncate">{m.description || '—'}</td>
                    <td className="text-slate-500 text-xs">{m.due_date}</td>
                    <td><StatusBadge status={m.status} /></td>
                    <td>
                      <select value={m.status}
                        onChange={(e) => updateMilestoneStatus(m.id, e.target.value)}
                        className="glass-select px-2 py-1 text-xs">
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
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
