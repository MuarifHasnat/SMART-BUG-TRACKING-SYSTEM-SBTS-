import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CreateProjectPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // প্রজেক্টের নাম থেকে Jira-র মতো অটোমেটিক Key তৈরি করার ফাংশন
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

    const token = localStorage.getItem('auth_token');

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ name, key, description }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || 'Could not create project.');
      }

      const createdProject = result.data;
      localStorage.setItem('active_project_id', createdProject.id);

      // ধাপ ৩ (Assign Developers পেজ)-এ পাঠিয়ে দেওয়া
      navigate(`/onboarding/team?project_id=${createdProject.id}&project_name=${encodeURIComponent(createdProject.name)}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 w-full max-w-lg p-8">
        {/* Step Indicator */}
        <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
          <span>Step 2 of 3</span>
          <span>•</span>
          <span>Create Project</span>
        </div>

        <h1 className="text-2xl font-bold text-slate-900">Create Your First Project</h1>
        <p className="text-xs text-slate-500 mt-1 mb-6">
          Projects hold your Kanban board, sprint issues, and developer assignments.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Project Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Smart Bug Tracking System"
              value={name}
              onChange={handleNameChange}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700">Project Key *</label>
              <span className="text-[11px] text-blue-600 font-mono bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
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
              className="w-40 px-3 py-2 text-sm font-bold uppercase tracking-wider border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows="3"
              placeholder="Briefly describe the goals or modules of this project..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50"
            />
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('/board')}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition cursor-pointer"
            >
              Skip to Board
            </button>
            <button
              type="submit"
              disabled={loading}
              className="py-2.5 px-6 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl shadow-sm transition-all cursor-pointer"
            >
              {loading ? 'Creating Project...' : 'Next: Assign Developers →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}