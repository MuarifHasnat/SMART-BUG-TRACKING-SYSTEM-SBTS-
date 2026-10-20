import React from 'react';
import { IconUser } from '../common/Icons';

const ROLE_BADGE = {
  PROJECT_MANAGER: { label: 'Project Manager', style: 'bg-purple-50 text-purple-700 border-purple-200' },
  DEVELOPER: { label: 'Developer', style: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  QA_TESTER: { label: 'QA Tester', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ADMIN: { label: 'Admin', style: 'bg-slate-900 text-white border-slate-800' },
};

const getAvatarGradient = (name = '') => {
  const gradients = [
    'from-indigo-500 to-purple-600',
    'from-blue-500 to-cyan-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
    'from-violet-500 to-fuchsia-600',
  ];
  const charCode = (name || '').charCodeAt(0) || 0;
  return gradients[charCode % gradients.length];
};

export default function WorkloadGrid({ workload = [] }) {
  if (!workload || workload.length === 0) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200/90 shadow-card text-center text-xs text-slate-400">
        <IconUser className="w-8 h-8 mx-auto text-slate-300 mb-2 stroke-1" />
        No team workload distribution available for this sprint.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {workload.map((user) => {
        const initials = user.name
          ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
          : 'U';
        const roleInfo = ROLE_BADGE[user.role] || {
          label: (user.role || 'Member').replace('_', ' '),
          style: 'bg-slate-100 text-slate-700 border-slate-200',
        };

        const activeCount = Number(user.active_issues) || 0;
        const totalCount = Number(user.total_issues) || 0;
        const pct = totalCount > 0 ? Math.min(100, Math.round((activeCount / totalCount) * 100)) : 0;

        return (
          <div
            key={user.user_id}
            className="group bg-white p-4 rounded-2xl border border-slate-200/90 shadow-card hover:shadow-card-hover hover:border-indigo-200/80 transition-all duration-200 flex flex-col justify-between"
          >
            {/* Top: Avatar, Name, Role */}
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${getAvatarGradient(
                    user.name
                  )} text-white flex items-center justify-center text-xs font-bold shadow-xs shrink-0`}
                >
                  {initials}
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 truncate leading-snug group-hover:text-indigo-600 transition-colors">
                    {user.name}
                  </h4>
                  <span
                    className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md mt-1 border ${roleInfo.style}`}
                  >
                    {roleInfo.label}
                  </span>
                </div>
              </div>

              {/* Bug count */}
              <div className="text-right shrink-0">
                <div className="text-sm font-black text-slate-900 leading-tight">
                  <span className="text-indigo-600">{activeCount}</span>
                  <span className="text-slate-400 font-normal text-xs"> / {totalCount}</span>
                </div>
                <div className="text-[10px] text-slate-400 font-medium">active bugs</div>
              </div>
            </div>

            {/* Workload progress bar */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                <span>Capacity Load</span>
                <span className="font-semibold text-slate-600">{pct}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    pct > 80
                      ? 'bg-rose-500'
                      : pct > 50
                      ? 'bg-amber-500'
                      : 'bg-indigo-600'
                  }`}
                  style={{ width: `${Math.max(8, pct)}%` }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
