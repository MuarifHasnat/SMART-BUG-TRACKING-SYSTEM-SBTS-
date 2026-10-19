import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ROLE_BADGE = {
  PROJECT_MANAGER: {
    label: '👔 Project Manager',
    style: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  DEVELOPER: {
    label: '💻 Developer',
    style: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  QA_TESTER: {
    label: '🧪 QA Tester',
    style: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  ADMIN: {
    label: '🛡️ Workspace Admin',
    style: 'bg-slate-800 text-white border-slate-700',
  },
};

const NAV_LINKS = [
  { path: '/dashboard', label: '📊 Dashboard' },
  { path: '/board', label: '📋 Kanban' },
  { path: '/issues', label: '📑 Issues' },
  { path: '/analytics', label: '📈 Analytics' },
  { path: '/sprint', label: '🎯 Sprint' },
  { path: '/team', label: '👥 Team' },
];

export default function WorkspaceHeader({ title, subtitle, action }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const signOut = () => {
    try {
      if (logout) logout();
    } catch (e) {}

    localStorage.removeItem('sbts_token');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('token');
    localStorage.removeItem('auth_user');

    window.location.href = '/login';
  };

  const role = user?.role?.toString() || 'DEVELOPER';
  const roleConfig = ROLE_BADGE[role] || {
    label: role.replaceAll('_', ' '),
    style: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <header className="mb-6 space-y-3">
      {/* Top Main Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          {action}

          {/* User and Role Badge */}
          <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-800 leading-tight">
                {user?.name || 'User'}
              </p>
              <span
                className={`inline-block text-[11px] font-bold px-2 py-0.5 mt-0.5 rounded-md border ${roleConfig.style}`}
              >
                {roleConfig.label}
              </span>
            </div>

            <button
              type="button"
              onClick={signOut}
              title="Sign out"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Links */}
      <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {NAV_LINKS.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`px-3 py-1.5 rounded-xl font-semibold border transition shrink-0 ${
                isActive
                  ? 'bg-slate-800 text-white border-slate-800 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-100'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
