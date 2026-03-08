import React, { useState, useEffect } from 'react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import SearchBar from '../components/SearchBar';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiX, FiDownload, FiUpload } from 'react-icons/fi';

export default function Publications() {
  const [publications, setPublications] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    project: '', title: '', authors: '', journal: '', publication_year: new Date().getFullYear(),
  });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchPublications = (search = '') => {
    setLoading(true);
    const params = search ? { search } : {};
    api.get('/publications/', { params })
      .then((res) => setPublications(res.data.results || res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPublications();
    api.get('/projects/')
      .then((res) => setProjects(res.data.results || res.data))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('project', form.project);
      formData.append('title', form.title);
      formData.append('authors', form.authors);
      formData.append('journal', form.journal);
      formData.append('publication_year', form.publication_year);
      if (file) formData.append('file_upload', file);

      await api.post('/publications/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Publication added!');
      setShowForm(false);
      setForm({ project: '', title: '', authors: '', journal: '', publication_year: new Date().getFullYear() });
      setFile(null);
      fetchPublications();
    } catch {
      toast.error('Failed to add publication');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-display font-bold gradient-text">Publications</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-gradient inline-flex items-center gap-2 px-5 py-2.5 text-sm">
          {showForm ? <FiX /> : <FiPlus />} {showForm ? 'Close' : 'Add Publication'}
        </button>
      </motion.div>

      <AnimatePresence>
        {showForm && (
          <motion.form onSubmit={handleSubmit}
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="glass-card p-6 space-y-4 overflow-hidden">
            <h3 className="text-base font-display font-semibold text-white">Add New Publication</h3>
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
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="glass-input w-full px-4 py-2.5 text-sm" required />
              </div>
              <div>
                <label className="form-label">Authors *</label>
                <input type="text" value={form.authors} onChange={(e) => setForm({ ...form, authors: e.target.value })}
                  className="glass-input w-full px-4 py-2.5 text-sm" required />
              </div>
              <div>
                <label className="form-label">Journal</label>
                <input type="text" value={form.journal} onChange={(e) => setForm({ ...form, journal: e.target.value })}
                  className="glass-input w-full px-4 py-2.5 text-sm" />
              </div>
              <div>
                <label className="form-label">Year *</label>
                <input type="number" value={form.publication_year} onChange={(e) => setForm({ ...form, publication_year: e.target.value })}
                  min="1990" max="2100" className="glass-input w-full px-4 py-2.5 text-sm" required />
              </div>
              <div>
                <label className="form-label">Upload File (PDF)</label>
                <label className="flex items-center gap-2 glass-input w-full px-4 py-2.5 text-sm cursor-pointer text-slate-400 hover:text-white transition-colors">
                  <FiUpload className="shrink-0" />
                  <span className="truncate">{file ? file.name : 'Choose file...'}</span>
                  <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setFile(e.target.files[0])} className="hidden" />
                </label>
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button type="submit" disabled={submitting} className="btn-gradient px-6 py-2.5 text-sm disabled:opacity-50">
                {submitting ? 'Adding...' : 'Add Publication'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost px-6 py-2.5 text-sm">Cancel</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <SearchBar onSearch={fetchPublications} placeholder="Search publications..." />

      {loading ? <LoadingSpinner /> : publications.length === 0 ? (
        <div className="empty-state"><p className="text-slate-500">No publications found.</p></div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-table">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Authors</th>
                  <th>Journal</th>
                  <th>Year</th>
                  <th>Project</th>
                  <th>File</th>
                </tr>
              </thead>
              <tbody>
                {publications.map((p) => (
                  <tr key={p.id}>
                    <td className="font-medium text-white max-w-xs truncate">{p.title}</td>
                    <td className="text-slate-400">{p.authors}</td>
                    <td className="text-slate-400">{p.journal || '—'}</td>
                    <td className="text-slate-500 text-xs font-mono">{p.publication_year}</td>
                    <td className="text-slate-400">{p.project_title}</td>
                    <td>
                      {p.file_upload ? (
                        <a href={p.file_upload} target="_blank" rel="noopener noreferrer"
                          className="text-brand-400 hover:text-brand-300 inline-flex items-center gap-1 text-xs font-medium transition-colors">
                          <FiDownload /> Download
                        </a>
                      ) : <span className="text-slate-600">—</span>}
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
