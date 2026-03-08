import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import SearchBar from '../components/SearchBar';
import { motion } from 'framer-motion';
import { FiPlus, FiEye } from 'react-icons/fi';

export default function Proposals() {
  const { isAdmin } = useAuth();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const fetchProposals = (searchQuery = '', status = '') => {
    setLoading(true);
    const params = {};
    if (searchQuery) params.search = searchQuery;
    if (status) params.status = status;
    api.get('/proposals/', { params })
      .then((res) => setProposals(res.data.results || res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProposals(search, statusFilter);
  }, [statusFilter, search]);

  const handleSearch = (query) => {
    setSearch(query);
    fetchProposals(query, statusFilter);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <h1 className="text-2xl font-display font-bold gradient-text">
          {isAdmin ? 'All Proposals' : 'My Proposals'}
        </h1>
        {!isAdmin && (
          <Link
            to="/proposals/new"
            className="btn-gradient inline-flex items-center gap-2 px-5 py-2.5 text-sm"
          >
            <FiPlus /> New Proposal
          </Link>
        )}
      </motion.div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <SearchBar onSearch={handleSearch} placeholder="Search proposals..." />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="glass-select px-4 py-2.5 text-sm"
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : proposals.length === 0 ? (
        <div className="empty-state">
          <p className="text-slate-500">No proposals found.</p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-table"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Research Area</th>
                  <th>Budget</th>
                  {isAdmin && <th>Submitted By</th>}
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {proposals.map((p) => (
                  <tr key={p.id}>
                    <td className="font-medium text-white max-w-xs truncate">
                      {p.title}
                    </td>
                    <td className="text-slate-400">{p.research_area}</td>
                    <td className="text-slate-300 font-mono text-xs">
                      ${Number(p.budget).toLocaleString()}
                    </td>
                    {isAdmin && (
                      <td className="text-slate-400">
                        {p.submitted_by_detail?.name || '—'}
                      </td>
                    )}
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="text-slate-500 text-xs">
                      {new Date(p.submission_date).toLocaleDateString()}
                    </td>
                    <td>
                      <Link
                        to={`/proposals/${p.id}`}
                        className="inline-flex items-center gap-1.5 text-brand-400 hover:text-brand-300 transition-colors font-medium text-xs"
                      >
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
