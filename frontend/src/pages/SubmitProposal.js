import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { FiSend, FiArrowLeft } from 'react-icons/fi';

export default function SubmitProposal() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    abstract: '',
    research_area: '',
    budget: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.abstract || !form.research_area || !form.budget) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await api.post('/proposals/', {
        ...form,
        budget: parseFloat(form.budget),
      });
      toast.success('Proposal submitted successfully!');
      navigate('/proposals');
    } catch (err) {
      const data = err.response?.data;
      const msg = data
        ? Object.values(data).flat().join(', ')
        : 'Failed to submit proposal';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate('/proposals')} className="inline-flex items-center gap-1.5 text-brand-400 hover:text-brand-300 text-sm font-medium mb-6 transition-colors">
          <FiArrowLeft /> Back to Proposals
        </button>
        <h1 className="text-2xl font-display font-bold gradient-text mb-6">Submit New Proposal</h1>
      </motion.div>

      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-6 space-y-5"
      >
        <div>
          <label className="form-label">Title *</label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            className="glass-input w-full px-4 py-3 text-sm"
            required
          />
        </div>
        <div>
          <label className="form-label">Abstract *</label>
          <textarea
            name="abstract"
            value={form.abstract}
            onChange={handleChange}
            rows={5}
            className="glass-input w-full px-4 py-3 text-sm resize-none"
            required
          />
        </div>
        <div>
          <label className="form-label">Research Area *</label>
          <input
            type="text"
            name="research_area"
            value={form.research_area}
            onChange={handleChange}
            className="glass-input w-full px-4 py-3 text-sm"
            required
          />
        </div>
        <div>
          <label className="form-label">Budget (USD) *</label>
          <input
            type="number"
            name="budget"
            value={form.budget}
            onChange={handleChange}
            min="0"
            step="0.01"
            className="glass-input w-full px-4 py-3 text-sm"
            required
          />
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="btn-gradient px-6 py-3 text-sm inline-flex items-center gap-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <><FiSend size={15} /> Submit Proposal</>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate('/proposals')}
            className="btn-ghost px-6 py-3 text-sm"
          >
            Cancel
          </button>
        </div>
      </motion.form>
    </div>
  );
}
