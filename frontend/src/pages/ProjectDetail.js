import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { FiArrowLeft } from 'react-icons/fi';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusValue, setStatusValue] = useState('');

  useEffect(() => {
    api.get(`/projects/${id}/`)
      .then((res) => {
        setProject(res.data);
        setStatusValue(res.data.status);
      })
      .catch(() => toast.error('Project not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const updateStatus = async () => {
    try {
      const res = await api.patch(`/projects/${id}/`, { status: statusValue });
      setProject(res.data);
      toast.success('Status updated!');
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!project) return <p className="text-slate-500">Project not found.</p>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate('/projects')}
        className="inline-flex items-center gap-1.5 text-brand-400 hover:text-brand-300 text-sm font-medium transition-colors"
      >
        <FiArrowLeft /> Back to Projects
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-6"
      >
        <div className="flex items-start justify-between mb-6">
          <h1 className="text-2xl font-display font-bold text-white">{project.title}</h1>
          <StatusBadge status={project.status} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
          <div>
            <p className="form-label">Based on Proposal</p>
            <p className="text-white font-medium">{project.proposal_title}</p>
          </div>
          <div>
            <p className="form-label">Duration</p>
            <p className="text-white font-medium">{project.start_date} → {project.end_date}</p>
          </div>
        </div>

        {project.researchers_detail?.length > 0 && (
          <div className="mb-6">
            <p className="form-label mb-2">Researchers</p>
            <div className="flex flex-wrap gap-2">
              {project.researchers_detail.map((r) => (
                <span key={r.id} className="px-3 py-1.5 rounded-lg text-sm font-medium text-brand-300" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                  {r.name} ({r.department})
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-3 border-t border-white/[0.06] pt-5">
          <select value={statusValue} onChange={(e) => setStatusValue(e.target.value)}
            className="glass-select px-4 py-2.5 text-sm">
            <option value="not_started">Not Started</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <button onClick={updateStatus} className="btn-gradient px-5 py-2.5 text-sm">
            Update Status
          </button>
        </div>
      </motion.div>

      {/* Milestones */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-6"
      >
        <h2 className="text-base font-display font-semibold text-white mb-4">Milestones</h2>
        {project.milestones?.length === 0 ? (
          <p className="text-slate-500 text-sm">No milestones yet.</p>
        ) : (
          <div className="space-y-3">
            {project.milestones?.map((m) => (
              <div key={m.id} className="flex items-center justify-between p-4 rounded-xl transition-all hover:bg-white/[0.03]" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div>
                  <p className="font-medium text-white text-sm">{m.milestone_title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{m.description}</p>
                </div>
                <div className="text-right">
                  <StatusBadge status={m.status} />
                  <p className="text-xs text-slate-500 mt-1.5">Due: {m.due_date}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
