import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function WorkspaceHeader({ title, subtitle, action }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  async function signOut() { await logout(); navigate('/login', { replace: true }); }
  return <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
    <div><h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1><p className="mt-1 text-xs text-slate-500">{subtitle}</p></div>
    <div className="flex items-center gap-3">{action}<div className="hidden text-right sm:block"><p className="text-sm font-semibold text-slate-800">{user?.name}</p><p className="text-[11px] text-slate-500">{user?.role?.toString().replaceAll('_', ' ')}</p></div><button onClick={signOut} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Sign out</button></div>
  </header>;
}
