import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProject } from '../context/ProjectContext';
import { IconBug, IconClock, IconChevronRight, IconArrowLeft } from '../components/common/Icons';
import { apiUrl, getToken, api } from '../services/api';

export default function CreateProjectPage() {
  const navigate = useNavigate();
  const { refreshProjects, setActiveProjectId } = useProject();
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const token = getToken();

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  // Jira-style automatic key generator
  const handleNameChange = (e) => {
    const projectName = e.target.value;
    setName(projectName);

    const generatedKey = projectName
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);

    setKey(generatedKey || projectName.slice(0, 4).toUpperCase().replace(/[^A-Z0-9]/g, ''));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const token = getToken();

    try {
      const result = await api('/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          key: key.trim().toUpperCase(),
          description: description.trim() || null,
          repository_url: repositoryUrl.trim() || null,
        }),
      });

      const createdProject = result.data;
      localStorage.setItem('active_project_id', createdProject.id);
      if (setActiveProjectId) setActiveProjectId(createdProject.id);
      if (refreshProjects) await refreshProjects();

      navigate(
        `/onboarding/team?project_id=${createdProject.id}&project_name=${encodeURIComponent(
          createdProject.name
        )}`
      );
    } catch (err) {
      setError(err.message || 'Could not create project.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-elevated border border-slate-200/90 w-full max-w-lg p-8 sm:p-10 animate-fade-in">
        {/* Back Button */}
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => navigate('/board')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600 transition cursor-pointer"
          >
            <IconArrowLeft className="w-4 h-4" />
            <span>Back to Board</span>
          </button>
        </div>

        {/* Step Indicator & Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-700 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-500/20 mb-3">
            <IconBug className="w-6 h-6" />
          </div>
          <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-1">
            <span>Step 2 of 3</span>
            <span>•</span>
            <span>Project Initialization</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Create New Project
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Projects hold your Kanban board, sprint issues, and developer assignments.
          </p>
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
              placeholder="e.g. Smart Bug Tracking System"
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
              placeholder="SBTS"
              value={key}
              onChange={(e) => setKey(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              className="w-36 px-3.5 py-2 text-xs font-bold uppercase tracking-wider border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white font-mono transition"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
              <span>GitHub Repository Link (Clone URL)</span>
              <span className="text-[10px] text-slate-400 font-normal">Optional</span>
            </label>
            <input
              type="url"
              placeholder="e.g. https://github.com/organization/repo.git"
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

          <div className="pt-3 flex items-center justify-between gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate('/board')}
              className="text-xs font-semibold text-slate-400 hover:text-slate-700 transition cursor-pointer"
            >
              Skip to Board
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
                  <span>Next: Assign Developers</span>
                  <IconChevronRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}