import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../services/api';
import { IconBug, IconClock } from '../components/common/Icons';

const IconMail = ({ className = 'w-4 h-4' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const IconLock = ({ className = 'w-4 h-4' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>
);

const IconEye = ({ className = 'w-4 h-4' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const IconEyeOff = ({ className = 'w-4 h-4' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
  </svg>
);

export default function LoginPage() {
  const demoAccounts = { admin: 'admin@sbts.local', manager: 'manager@sbts.local', developer: 'developer@sbts.local', tester: 'tester@sbts.local' };
  const [email, setEmail] = useState(() => demoAccounts[new URLSearchParams(window.location.search).get('demo')] || '');
  const [password, setPassword] = useState(() => new URLSearchParams(window.location.search).has('demo') ? 'password123' : '');
  const [showPassword, setShowPassword] = useState(false);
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
      .then(() => navigate('/dashboard', { replace: true }))
      .catch(() => setError('Authentication could not finish. Please try again.'))
      .finally(() => setLoading(false));
  }, [auth, navigate]);

  const executeLogin = async (loginEmail, loginPassword) => {
    setError('');
    setLoading(true);

    try {
      if (auth && auth.login) {
        await auth.login({ email: loginEmail, password: loginPassword, remember });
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
      }
      navigate('/dashboard', { replace: true });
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
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-white select-none">
      {/* Left Column: Dark Gradient Branding Panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 lg:p-16 relative overflow-hidden bg-gradient-to-br from-[#1e144f] via-[#2c1e6d] to-[#432d94]">
        {/* Ambient Glows */}
        <div className="absolute -top-32 -left-32 w-[460px] h-[460px] bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-[460px] h-[460px] bg-violet-600/25 rounded-full blur-3xl pointer-events-none" />

        {/* Top: Logo & Title */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-inner">
            <IconBug className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-white tracking-wide">SBTS Pro</div>
            <div className="text-[10px] font-semibold text-indigo-300 tracking-widest uppercase">
              BUG TRACKING
            </div>
          </div>
        </div>

        {/* Middle: Brand Headline */}
        <div className="relative z-10 max-w-lg my-auto py-12">
          <div className="w-10 h-1 bg-white/40 rounded-full mb-6" />
          <span className="text-[11px] font-bold text-indigo-300 tracking-widest uppercase block mb-3">
            SMART BUG TRACKING SYSTEM
          </span>
          <h1 className="text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight mb-4">
            Find it. Assign it. Fix it.
          </h1>
          <p className="text-sm text-indigo-100/80 leading-relaxed font-normal max-w-md">
            Keep project issues, developer assignments, and QA verification moving together in one workspace.
          </p>
        </div>

        {/* Bottom: Pill Keywords */}
        <div className="relative z-10 text-[11px] font-mono font-medium tracking-wider text-indigo-300/70 uppercase">
          PROJECTS &nbsp;/&nbsp; SPRINTS &nbsp;/&nbsp; QUALITY
        </div>
      </div>

      {/* Right Column: Clean Form Panel */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-10 lg:p-16 bg-white min-h-screen overflow-y-auto">
        {/* Back to Home Link */}
        <div className="w-full max-w-md mx-auto mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition group"
          >
            <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
            <span>Back to home</span>
          </Link>
        </div>

        {/* Form Container */}
        <div className="w-full max-w-md mx-auto my-auto">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Sign in to SBTS
            </h2>
            <p className="text-xs text-slate-500 mt-1.5">
              Access your project board, assigned issues, and team updates.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <IconMail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  placeholder="rakib1122@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs text-slate-900 bg-[#f4f7ff] border border-indigo-100/80 rounded-xl placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <IconLock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 text-xs text-slate-900 bg-[#f4f7ff] border border-indigo-100/80 rounded-xl placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Remember me</span>
              </label>
            </div>

            {/* Sign in Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-card shadow-indigo-600/25 transition cursor-pointer"
            >
              {loading ? (
                <span className="inline-flex items-center gap-1.5">
                  <IconClock className="w-3.5 h-3.5 animate-spin" />
                  <span>Signing in…</span>
                </span>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          {/* New to SBTS Link */}
          <div className="mt-6 text-center text-xs text-slate-500">
            New to SBTS?{' '}
            <Link to="/register" className="text-indigo-600 font-bold hover:underline">
              Create an account
            </Link>
          </div>
        </div>

        {/* Empty bottom spacer for balance */}
        <div className="hidden lg:block h-6" />
      </div>
    </div>
  );
}
