import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../services/api';
import { IconBug, IconClock, IconShield, IconUser } from '../components/common/Icons';

export default function LoginPage() {
  const demoAccounts = { admin: 'admin@sbts.local', manager: 'manager@sbts.local', developer: 'developer@sbts.local', tester: 'tester@sbts.local' };
  const [email, setEmail] = useState(() => demoAccounts[new URLSearchParams(window.location.search).get('demo')] || '');
  const [password, setPassword] = useState(() => new URLSearchParams(window.location.search).has('demo') ? 'password123' : '');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const auth = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('error');
    if (oauthError) {
      setError('Login could not be completed. Please try again.');
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    const hash = new URLSearchParams(window.location.hash.slice(1));
    const token = hash.get('access_token');
    if (!token) return;
    window.history.replaceState({}, document.title, window.location.pathname);
    setLoading(true);
    auth.loginWithToken(token)
      .then((signedInUser) => navigate(signedInUser?.role === 'PROJECT_MANAGER' ? '/team' : '/board', { replace: true }))
      .catch(() => setError('Authentication could not finish. Please try again.'))
      .finally(() => setLoading(false));
  }, [auth, navigate]);

  const executeLogin = async (loginEmail, loginPassword) => {
    setError('');
    setLoading(true);

    try {
      let signedInUser = null;
      if (auth && auth.login) {
        signedInUser = await auth.login({ email: loginEmail, password: loginPassword, remember });
      } else {
        const res = await fetch(apiUrl('/api/auth/login'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ email: loginEmail, password: loginPassword }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Login failed');
        localStorage.setItem('sbts_token', data.token);
        localStorage.setItem('auth_token', data.token);
        signedInUser = data.user;
      }
      navigate(signedInUser?.role === 'PROJECT_MANAGER' ? '/team' : '/board');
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



  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-elevated border border-slate-200/90 w-full max-w-md p-8 sm:p-10 animate-fade-in">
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

        {/* Brand Logo & Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-700 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-500/20 mb-3">
            <IconBug className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
            Smart Bug Tracking System
          </span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-2">
            Welcome to SBTS
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Enterprise defect management with real-time sync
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
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
            Remember me
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition shadow-card shadow-indigo-600/25 disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Signing in…' : 'Sign in to Workspace'}
          </button>
        </form>

        {/* Sign up link */}
        <div className="mt-6 pt-4 border-t border-slate-100 text-center">
          <Link
            to="/register"
            className="inline-block w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition shadow-card"
          >
            Create New Account & Choose Role →
          </Link>
        </div>
      </div>
    </div>
  );
}
