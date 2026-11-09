import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../services/api';
import { IconBug, IconClock, IconShield, IconUser } from '../components/common/Icons';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@sbts.local');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const auth = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('error');
    const messages = {
      google_not_configured: 'Google sign-in is not configured yet. Add the Google OAuth credentials to the backend environment.',
      google_sign_in_cancelled: 'Google sign-in was cancelled.',
      google_email_unverified: 'Google could not verify this email address.',
      google_auth_failed: 'Google sign-in failed. Please try again.',
    };
    if (oauthError) {
      setError(messages[oauthError] || 'Google sign-in failed. Please try again.');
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
      .catch(() => setError('Google sign-in could not finish. Please try again.'))
      .finally(() => setLoading(false));
  }, [auth, navigate]);

  const executeLogin = async (loginEmail, loginPassword) => {
    setError('');
    setLoading(true);

    try {
      let signedInUser = null;
      if (auth && auth.login) {
        signedInUser = await auth.login({ email: loginEmail, password: loginPassword });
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

  const handleQuickDemo = async (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
    await executeLogin(demoEmail, 'password123');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-elevated border border-slate-200/90 w-full max-w-md p-8 sm:p-10 animate-fade-in">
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

        {/* 1-Click Role Demo Switcher */}
        <div className="mb-6 p-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2.5">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>1-Click Role Login:</span>
            </span>
            <span className="text-[10px] text-slate-400 font-normal">Pre-seeded accounts</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemo('admin@sbts.local')}
              className="py-2 px-2 text-center bg-white hover:bg-slate-100 text-slate-900 border border-slate-200 rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer"
            >
              🛡️ Admin
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemo('manager@sbts.local')}
              className="py-2 px-2 text-center bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer"
            >
              👔 Manager
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemo('developer@sbts.local')}
              className="py-2 px-2 text-center bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer"
            >
              💻 Developer
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickDemo('tester@sbts.local')}
              className="py-2 px-2 text-center bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer"
            >
              🧪 QA Tester
            </button>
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

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition shadow-card shadow-indigo-600/25 disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Signing in…' : 'Sign in to Workspace'}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5 text-[10px] font-semibold text-slate-400">
          <span className="h-px flex-1 bg-slate-200" />
          OR CONTINUE WITH
          <span className="h-px flex-1 bg-slate-200" />
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={() => { setError(''); setLoading(true); window.location.assign(apiUrl('/auth/google')); }}
          className="w-full py-2.5 px-4 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs transition flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
        >
          <svg aria-hidden="true" viewBox="0 0 48 48" className="w-4 h-4">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4)" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.92 46.98 31.7 46.98 24.55Z" />
            <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.2a23.9 23.9 0 0 0 0 21.58l7.98-6.2Z" transform="translate(0 4)" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.9 2.3-8.18 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.2C6.51 42.62 14.62 48 24 48Z" />
          </svg>
          {loading ? 'Connecting to Google…' : 'Continue with Google'}
        </button>



        {/* Sign up link */}
        <div className="mt-5 pt-4 border-t border-slate-100 text-center">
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
