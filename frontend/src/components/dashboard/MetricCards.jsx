import React from 'react';

export default function MetricCards({ metrics = {} }) {
  const cards = [
    {
      label: 'Total Issues',
      value: metrics.total ?? 0,
      borderColor: 'border-slate-300',
      textColor: 'text-slate-900',
      bgColor: 'bg-white',
      badge: 'All Bugs',
    },
    {
      label: 'Open',
      value: metrics.open ?? 0,
      borderColor: 'border-blue-400',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50/40',
      badge: 'Unassigned / New',
    },
    {
      label: 'In Progress',
      value: metrics.in_progress ?? 0,
      borderColor: 'border-amber-400',
      textColor: 'text-amber-600',
      bgColor: 'bg-amber-50/40',
      badge: 'Active Work',
    },
    {
      label: 'In Review',
      value: metrics.in_review ?? 0,
      borderColor: 'border-purple-400',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50/40',
      badge: 'PR / Verification',
    },
    {
      label: 'Resolved',
      value: metrics.resolved ?? 0,
      borderColor: 'border-emerald-400',
      textColor: 'text-emerald-600',
      bgColor: 'bg-emerald-50/40',
      badge: 'Fixed Bugs',
    },
    {
      label: 'Critical',
      value: metrics.critical ?? 0,
      borderColor: 'border-rose-400',
      textColor: 'text-rose-600',
      bgColor: 'bg-rose-50/40',
      badge: 'High Urgency',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-6">
      {cards.map((c, idx) => (
        <div
          key={idx}
          className={`p-4 rounded-2xl border ${c.borderColor} ${c.bgColor} shadow-xs transition hover:shadow-sm`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              {c.label}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          </div>
          <div className={`text-2xl font-black mt-2 tracking-tight ${c.textColor}`}>
            {c.value}
          </div>
          <p className="text-[10px] text-slate-400 font-medium mt-1 truncate">
            {c.badge}
          </p>
        </div>
      ))}
    </div>
  );
}
