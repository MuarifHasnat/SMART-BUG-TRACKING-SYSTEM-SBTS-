import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@sbts.local');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const auth = useAuth();

  const executeLogin = async (loginEmail, loginPassword) => {
    setError('');
    setLoading(true);

    try {
      if (auth && auth.login) {
        await auth.login({ email: loginEmail, password: loginPassword });
      } else {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ email: loginEmail, password: loginPassword }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Login failed');
        localStorage.setItem('sbts_token', data.token);
        localStorage.setItem('auth_token', data.token);
      }
      navigate('/board');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await executeLogin(email, password);
  };

  const handleQuickDemo = async (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
    await executeLogin(demoEmail, 'password123');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 w-full max-w-md p-8">
        <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">
          WELCOME BACK
        </p>
        <h1 className="text-2xl font-bold text-slate-900">Sign in to your workspace</h1>
        <p className="text-xs text-slate-500 mt-1 mb-5">
          Select a role demo or enter your credentials.
        </p>

        {/* 1-Click Quick Demo Login for Sir / Presentation */}
        <div className="mb-6 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
          <p className="text-xs font-semibold text-slate-700 mb-2.5 flex items-center justify-between">
            <span>⚡ 1-Click Demo Login (Role-Based):</span>
            <span className="text-[10px] text-blue-600 font-normal">No password needed</span>
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemo('manager@sbts.local')}
              className="py-2 px-1 text-center bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 rounded-lg text-xs font-semibold transition"
            >
              👔 Manager
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemo('developer@sbts.local')}
              className="py-2 px-1 text-center bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-lg text-xs font-semibold transition"
            >
              💻 Developer
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemo('tester@sbts.local')}
              className="py-2 px-1 text-center bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold transition"
            >
              🧪 QA Tester
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition shadow-sm disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-4">
          Default seed password: password123
        </p>

        {/* Notun Sign Up Link */}
        <div className="mt-5 pt-4 border-t border-slate-100 text-center">
          <Link
            to="/register"
            className="inline-block w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition"
          >
            Create New Account (Choose Role) →
          </Link>
        </div>
      </div>
    </div>
  );
}