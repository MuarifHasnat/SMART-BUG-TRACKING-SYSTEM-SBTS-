import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { IconBug, IconClock, IconShield, IconUser } from '../components/common/Icons';
import { apiUrl, setToken } from '../services/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'PROJECT_MANAGER',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.password_confirmation) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      if (register) {
        await register(formData);
      } else {
        const res = await fetch(apiUrl('/api/auth/register'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(formData),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Registration failed.');
        }

        setToken(data.token);
        localStorage.setItem('auth_token', data.token);
        localStorage.setItem('sbts_token', data.token);
        localStorage.setItem('auth_user', JSON.stringify(data.user));
      }

      const destination = formData.role === 'PROJECT_MANAGER' ? '/onboarding/project' : '/board';
      navigate(destination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-elevated border border-slate-200/90 w-full max-w-lg p-8 sm:p-10 animate-fade-in">
        {/* Back to Home Button */}
        <div className="flex items-center justify-between mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600 transition group"
          >
            <span className="group-hover:-translate-x-0.5 transition-transform">&larr;</span>
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Step Indicator & Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-700 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-500/20 mb-3">
            <IconBug className="w-6 h-6" />
          </div>
          <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-1">
            <span>Step 1 of 3</span>
            <span>•</span>
            <span>Create Workspace Profile</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Create Workspace Account
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Set up your engineering account with role-based access control (RBAC).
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
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Wasiur Rahman"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Work Email <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              required
              placeholder="wasi@sbts.local"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Select Your Workspace Role (RBAC) <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {[
                { id: 'PROJECT_MANAGER', label: 'Project Manager', desc: 'Sprints & Triage', icon: '👔' },
                { id: 'DEVELOPER', label: 'Software Developer', desc: 'Code & Fixes', icon: '💻' },
                { id: 'QA_TESTER', label: 'QA Tester', desc: 'Bug Verification', icon: '🧪' },
                { id: 'ADMIN', label: 'Workspace Admin', desc: 'Full System Control', icon: '🛡️' },
              ].map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, role: role.id })}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center gap-2.5 ${
                    formData.role === role.id
                      ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <span className="text-lg">{role.icon}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800">{role.label}</div>
                    <div className="text-[10px] text-slate-400">{role.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password <span className="text-rose-500">*</span>
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="Min 6 characters"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Confirm Password <span className="text-rose-500">*</span>
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="Repeat password"
                value={formData.password_confirmation}
                onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-card shadow-indigo-600/25 transition cursor-pointer mt-2"
          >
            {loading ? (
              <span className="inline-flex items-center gap-1.5">
                <IconClock className="w-3.5 h-3.5 animate-spin" />
                <span>Creating Account…</span>
              </span>
            ) : formData.role === 'PROJECT_MANAGER' ? (
              'Continue to Project Setup →'
            ) : (
              'Complete Sign Up & Go to Board →'
            )}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-600 font-bold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}