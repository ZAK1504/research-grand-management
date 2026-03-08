import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { motion } from 'framer-motion';
import {
  FiFileText, FiFolder, FiDollarSign, FiBookOpen,
  FiUsers, FiCheckCircle, FiClock, FiXCircle
} from 'react-icons/fi';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card px-4 py-3 text-sm" style={{ background: 'rgba(15,15,30,0.95)', border: '1px solid rgba(255,255,255,0.1)' }}>
        <p className="text-white font-semibold">{label || payload[0].name}</p>
        <p className="text-brand-300 mt-0.5">
          {typeof payload[0].value === 'number' && payload[0].value > 1000
            ? `$${Number(payload[0].value).toLocaleString()}`
            : payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { isAdmin, user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/dashboard/')
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!stats) return <p className="text-slate-500">Failed to load dashboard.</p>;

  if (isAdmin) return <AdminDashboard stats={stats} user={user} />;
  return <ResearcherDashboard stats={stats} user={user} />;
}

function ChartCard({ title, children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
      className="glass-card p-6"
    >
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-5">{title}</h3>
      {children}
    </motion.div>
  );
}

function AdminDashboard({ stats, user }) {
  const proposalPieData = (stats.proposals_by_status || []).map((s) => ({
    name: s.status.charAt(0).toUpperCase() + s.status.slice(1),
    value: s.count,
  }));

  const projectPieData = (stats.projects_by_status || []).map((s) => ({
    name: s.status.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    value: s.count,
  }));

  const deptData = (stats.proposals_by_department || []).map((d) => ({
    name: d.submitted_by__department || 'Unknown',
    count: d.count,
  }));

  const fundingData = (stats.funding_by_agency || []).map((f) => ({
    name: f.funding_agency,
    amount: parseFloat(f.total),
  }));

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-brand-500/10 to-purple-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        <div className="relative z-10">
          <h1 className="text-2xl font-display font-bold text-white">
            Welcome back, <span className="gradient-text">{user?.name || 'Admin'}</span>
          </h1>
          <p className="text-slate-400 mt-1 text-sm">Here's what's happening with your research system today.</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={stats.total_users} icon={<FiUsers />} color="blue" />
        <StatCard title="Total Proposals" value={stats.total_proposals} icon={<FiFileText />} color="purple" />
        <StatCard title="Approved" value={stats.approved_proposals} icon={<FiCheckCircle />} color="green" />
        <StatCard title="Pending" value={stats.pending_proposals} icon={<FiClock />} color="yellow" />
        <StatCard title="Active Projects" value={stats.active_projects} icon={<FiFolder />} color="indigo" />
        <StatCard title="Completed" value={stats.completed_projects} icon={<FiCheckCircle />} color="teal" />
        <StatCard title="Total Grants" value={stats.total_grants} icon={<FiDollarSign />} color="pink" />
        <StatCard
          title="Total Funding"
          value={`$${Number(stats.total_funding).toLocaleString()}`}
          icon={<FiDollarSign />}
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {proposalPieData.length > 0 && (
          <ChartCard title="Proposals by Status" delay={0.1}>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={proposalPieData} cx="50%" cy="50%" outerRadius={100} innerRadius={55} dataKey="value" strokeWidth={0}>
                  {proposalPieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }}
                  formatter={(value) => <span style={{ color: '#94a3b8' }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {projectPieData.length > 0 && (
          <ChartCard title="Project Status Breakdown" delay={0.2}>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={projectPieData} cx="50%" cy="50%" outerRadius={100} innerRadius={55} dataKey="value" strokeWidth={0}>
                  {projectPieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[(i + 2) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: '12px' }}
                  formatter={(value) => <span style={{ color: '#94a3b8' }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {deptData.length > 0 && (
          <ChartCard title="Proposals by Department" delay={0.3}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} />
                <YAxis tick={{ fill: '#64748b' }} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="url(#barGradient1)" radius={[6, 6, 0, 0]} />
                <defs>
                  <linearGradient id="barGradient1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {fundingData.length > 0 && (
          <ChartCard title="Funding Distribution" delay={0.4}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={fundingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} />
                <YAxis tick={{ fill: '#64748b' }} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="amount" fill="url(#barGradient2)" radius={[6, 6, 0, 0]} />
                <defs>
                  <linearGradient id="barGradient2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
      </div>
    </div>
  );
}

function ResearcherDashboard({ stats, user }) {
  const pieData = (stats.proposals_by_status || []).map((s) => ({
    name: s.status.charAt(0).toUpperCase() + s.status.slice(1),
    value: s.count,
  }));

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-brand-500/10 to-purple-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        <div className="relative z-10">
          <h1 className="text-2xl font-display font-bold text-white">
            Welcome back, <span className="gradient-text">{user?.name || 'Researcher'}</span>
          </h1>
          <p className="text-slate-400 mt-1 text-sm">Here's your research activity overview.</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="My Proposals" value={stats.my_proposals} icon={<FiFileText />} color="blue" />
        <StatCard title="Approved" value={stats.approved_proposals} icon={<FiCheckCircle />} color="green" />
        <StatCard title="Pending" value={stats.pending_proposals} icon={<FiClock />} color="yellow" />
        <StatCard title="Rejected" value={stats.rejected_proposals} icon={<FiXCircle />} color="red" />
        <StatCard title="My Projects" value={stats.my_projects} icon={<FiFolder />} color="indigo" />
        <StatCard title="Active" value={stats.active_projects} icon={<FiFolder />} color="purple" />
        <StatCard title="My Grants" value={stats.my_grants} icon={<FiDollarSign />} color="pink" />
        <StatCard title="Publications" value={stats.my_publications} icon={<FiBookOpen />} color="teal" />
      </div>

      {pieData.length > 0 && (
        <ChartCard title="My Proposals by Status" delay={0.2}>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} innerRadius={55} dataKey="value" strokeWidth={0}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '12px' }}
                formatter={(value) => <span style={{ color: '#94a3b8' }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
    </div>
  );
}
