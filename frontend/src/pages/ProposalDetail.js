import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiCheckCircle, FiXCircle } from 'react-icons/fi';

export default function ProposalDetail() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    api.get(`/proposals/${id}/`)
      .then((res) => setProposal(res.data))
      .catch(() => toast.error('Proposal not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAction = async (action) => {
    setActionLoading(true);
    try {
      const res = await api.post(`/proposals/${id}/${action}/`, { remarks });
      setProposal(res.data);
      toast.success(`Proposal ${action}d successfully!`);
    } catch {
      toast.error(`Failed to ${action} proposal`);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!proposal) return <p className="text-slate-500">Proposal not found.</p>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate('/proposals')}
        className="inline-flex items-center gap-1.5 text-brand-400 hover:text-brand-300 text-sm font-medium transition-colors"
      >
        <FiArrowLeft /> Back to Proposals
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-6"
      >
        <div className="flex items-start justify-between mb-6">
          <h1 className="text-2xl font-display font-bold text-white">{proposal.title}</h1>
          <StatusBadge status={proposal.status} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
          <div>
            <p className="form-label">Research Area</p>
            <p className="text-white font-medium">{proposal.research_area}</p>
          </div>
          <div>
            <p className="form-label">Budget</p>
            <p className="text-white font-medium font-mono">${Number(proposal.budget).toLocaleString()}</p>
          </div>
          <div>
            <p className="form-label">Submitted By</p>
            <p className="text-white font-medium">{proposal.submitted_by_detail?.name || '—'}</p>
          </div>
          <div>
            <p className="form-label">Submission Date</p>
            <p className="text-white font-medium">{new Date(proposal.submission_date).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="mb-6">
          <p className="form-label">Abstract</p>
          <p className="text-slate-300 leading-relaxed text-sm">{proposal.abstract}</p>
        </div>

        {proposal.admin_remarks && (
          <div className="mb-6 p-4 rounded-xl" style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
            <p className="form-label">Admin Remarks</p>
            <p className="text-slate-300 text-sm">{proposal.admin_remarks}</p>
          </div>
        )}

        {isAdmin && proposal.status === 'pending' && (
          <div className="border-t border-white/[0.06] pt-6 space-y-4">
            <h3 className="text-base font-display font-semibold text-white">Review Proposal</h3>
            <div>
              <label className="form-label">Remarks (optional)</label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={3}
                className="glass-input w-full px-4 py-3 text-sm resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleAction('approve')}
                disabled={actionLoading}
                className="btn-success px-6 py-2.5 text-sm inline-flex items-center gap-2 disabled:opacity-50"
              >
                <FiCheckCircle /> Approve
              </button>
              <button
                onClick={() => handleAction('reject')}
                disabled={actionLoading}
                className="btn-danger px-6 py-2.5 text-sm inline-flex items-center gap-2 disabled:opacity-50"
              >
                <FiXCircle /> Reject
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
