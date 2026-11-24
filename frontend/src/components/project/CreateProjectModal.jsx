import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProject } from '../../context/ProjectContext';
import { api } from '../../services/api';
import {
  IconClose,
  IconBug,
  IconClock,
  IconPlus,
  IconCheck,
} from '../common/Icons';

export default function CreateProjectModal({ isOpen, onClose, onCreated }) {
  const navigate = useNavigate();
  const { setActiveProjectId, refreshProjects } = useProject();

  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  // Jira-style automatic key generator
  const handleNameChange = (e) => {
    const val = e.target.value;
    setName(val);

    const generatedKey = val
      .trim()
      .split(/[\s_-]+/)
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);

    setKey(generatedKey || val.slice(0, 4).toUpperCase().replace(/[^A-Z0-9]/g, ''));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }
    if (!key.trim()) {
      setError('Project key is required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api('/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          key: key.trim().toUpperCase(),
          description: description.trim() || null,
          repository_url: repositoryUrl.trim() || null,
        }),
      });

      const created = res.data;
      if (refreshProjects) await refreshProjects();
      if (setActiveProjectId && created?.id) {
        setActiveProjectId(created.id);
      }

      // Reset form
      setName('');
      setKey('');
      setDescription('');
      setRepositoryUrl('');

      if (onCreated) {
        onCreated(created);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Could not create project. Please verify inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
      <div
        className="bg-white rounded-3xl shadow-elevated border border-slate-200/90 w-full max-w-lg p-6 sm:p-8 relative animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
        >
          <IconClose className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 shrink-0">
            <IconBug className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 leading-tight">
              Create New Project
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Set up a new workspace for bug tracking and sprint management
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Project Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Payment Gateway Service"
              value={name}
              onChange={handleNameChange}
              className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">
                Project Key <span className="text-rose-500">*</span>
              </label>
              <span className="text-[11px] text-indigo-700 font-mono font-bold bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                Preview: {key || 'PROJ'}-101
              </span>
            </div>
            <input
              type="text"
              required
              maxLength={10}
              placeholder="PGS"
              value={key}
              onChange={(e) =>
                setKey(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))
              }
              className="w-36 px-3.5 py-2 text-xs font-bold uppercase tracking-wider border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white font-mono transition"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Unique prefix for issue tracking numbers (max 10 chars).
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
              <span>GitHub Repository Link (Clone URL)</span>
              <span className="text-[10px] text-slate-400 font-normal">Optional</span>
            </label>
            <input
              type="url"
              placeholder="e.g. https://github.com/org/repo.git"
              value={repositoryUrl}
              onChange={(e) => setRepositoryUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white font-mono transition"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Developers and QA testers will 1-click clone this repo to start development & testing.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Description (Optional)
            </label>
            <textarea
              rows="3"
              placeholder="Briefly describe the engineering scope or modules of this project..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition leading-relaxed"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-card shadow-indigo-600/25 transition cursor-pointer inline-flex items-center gap-1.5"
            >
              {loading ? (
                <>
                  <IconClock className="w-3.5 h-3.5 animate-spin" />
                  <span>Creating Project…</span>
                </>
              ) : (
                <>
                  <IconPlus className="w-3.5 h-3.5" />
                  <span>Create Project</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

