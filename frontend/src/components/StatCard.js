import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ title, value, icon, color = 'blue' }) {
  const gradients = {
    blue: 'from-blue-500 to-cyan-400',
    green: 'from-emerald-500 to-teal-400',
    yellow: 'from-amber-500 to-yellow-400',
    red: 'from-rose-500 to-pink-400',
    purple: 'from-purple-500 to-violet-400',
    indigo: 'from-indigo-500 to-blue-400',
    pink: 'from-pink-500 to-rose-400',
    teal: 'from-teal-500 to-emerald-400',
  };

  const glows = {
    blue: 'rgba(59,130,246,0.15)',
    green: 'rgba(16,185,129,0.15)',
    yellow: 'rgba(245,158,11,0.15)',
    red: 'rgba(244,63,94,0.15)',
    purple: 'rgba(168,85,247,0.15)',
    indigo: 'rgba(99,102,241,0.15)',
    pink: 'rgba(236,72,153,0.15)',
    teal: 'rgba(20,184,166,0.15)',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="glass-card p-5 relative overflow-hidden group"
      style={{ boxShadow: `0 4px 30px ${glows[color]}` }}
    >
      {/* Subtle gradient accent at top */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${gradients[color]} opacity-60`} />

      <div className="flex items-center justify-between relative z-10">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-display font-bold text-white mt-1.5">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradients[color]} flex items-center justify-center text-white text-xl shadow-lg opacity-90 group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
