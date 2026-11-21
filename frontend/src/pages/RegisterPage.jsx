import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { IconClock, IconUser } from '../components/common/Icons';
import { apiUrl, setToken } from '../services/api';
import AuthLayout from '../components/auth/AuthLayout';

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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

      const destination = formData.role === 'PROJECT_MANAGER' ? '/onboarding/project' : '/dashboard';
      navigate(destination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" description="Choose your team role and get set up to track and resolve project issues.">
      {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-800">I am signing up as</label>
          <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="w-full appearance-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10">
            <option value="PROJECT_MANAGER">Project manager (create a project workspace)</option>
            <option value="DEVELOPER">Developer (join a project team)</option>
            <option value="QA_TESTER">QA tester (report and verify issues)</option>
          </select>
        </div>
        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-800">Full name</label>
          <div className="relative"><span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"><IconUser className="h-4 w-4" /></span>
            <input type="text" required autoComplete="name" placeholder="Your full name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10" />
          </div>
        </div>
        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-800">Email address</label>
          <div className="relative"><span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"><IconMail /></span>
            <input type="email" required autoComplete="email" placeholder="you@company.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-800">Password</label>
            <div className="relative"><span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"><IconLock /></span>
              <input type={showPassword ? 'text' : 'password'} required minLength={6} autoComplete="new-password" placeholder="At least 6 characters" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">{showPassword ? <IconEyeOff /> : <IconEye />}</button>
            </div>
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-800">Confirm password</label>
            <div className="relative"><span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"><IconLock /></span>
              <input type={showConfirmPassword ? 'text' : 'password'} required minLength={6} autoComplete="new-password" placeholder="Repeat password" value={formData.password_confirmation} onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10" />
              <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} aria-label={showConfirmPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">{showConfirmPassword ? <IconEyeOff /> : <IconEye />}</button>
            </div>
          </div>
        </div>
        <button type="submit" disabled={loading} className="mt-2 w-full rounded-xl bg-indigo-700 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-900/15 transition hover:bg-indigo-800 focus:outline-none focus:ring-4 focus:ring-indigo-600/20 disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? <span className="inline-flex items-center gap-2"><IconClock className="h-4 w-4 animate-spin" />Creating account…</span> : formData.role === 'PROJECT_MANAGER' ? 'Create workspace' : 'Create account'}
        </button>
      </form>
      <p className="mt-7 border-t border-slate-100 pt-6 text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-bold text-indigo-700 hover:text-indigo-900">Sign in</Link></p>
      <p className="mt-3 text-center text-xs leading-5 text-slate-400">Developers and testers can be assigned to a project by its project manager.</p>
    </AuthLayout>
  );
}
