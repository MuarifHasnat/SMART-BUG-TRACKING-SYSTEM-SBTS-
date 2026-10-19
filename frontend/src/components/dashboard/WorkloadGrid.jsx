import React from 'react';

const ROLE_BADGE = {
  PROJECT_MANAGER: { label: 'Manager', style: 'bg-purple-100 text-purple-700' },
  DEVELOPER: { label: 'Developer', style: 'bg-blue-100 text-blue-700' },
  QA_TESTER: { label: 'QA Tester', style: 'bg-emerald-100 text-emerald-700' },
  ADMIN: { label: 'Admin', style: 'bg-slate-800 text-white' },
};

export default function WorkloadGrid({ workload = [] }) {
  if (!workload || workload.length === 0) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">
        No team workload data available yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {workload.map((user) => {
        const initials = user.name
          ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
          : 'U';
        const roleInfo = ROLE_BADGE[user.role] || {
          label: (user.role || 'Member').replace('_', ' '),
          style: 'bg-slate-100 text-slate-700',
        };

        return (
          <div
            key={user.user_id}
            className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between gap-3 hover:border-slate-300 transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-700 shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-slate-800 truncate leading-tight">
                  {user.name}
                </h4>
                <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md mt-1 ${roleInfo.style}`}>
                  {roleInfo.label}
                </span>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-xs font-bold text-slate-800">
                <span className="text-blue-600">{user.active_issues}</span>
                <span className="text-slate-400 font-normal"> / {user.total_issues}</span>
              </div>
              <div className="text-[10px] text-slate-400 font-medium">active bugs</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
