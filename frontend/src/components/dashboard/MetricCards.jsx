import React from 'react';
import {
  IconBug,
  IconClock,
  IconCheckCircle,
  IconAlertTriangle,
  IconKanban,
  IconSparkles,
  IconCheck,
} from '../common/Icons';

export default function MetricCards({ metrics = {} }) {
  const cards = [
    {
      label: 'Total Issues',
      value: metrics.total ?? 0,
      badge: 'All Scope',
      icon: IconBug,
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-100',
      iconClass: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Open',
      value: metrics.open ?? 0,
      badge: 'Awaiting Triage',
      icon: IconKanban,
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-100',
      iconClass: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'In Progress',
      value: metrics.in_progress ?? 0,
      badge: 'In Development',
      icon: IconClock,
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-100',
      iconClass: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'In Review',
      value: metrics.in_review ?? 0,
      badge: 'QA Review',
      icon: IconSparkles,
      badgeClass: 'bg-purple-50 text-purple-700 border-purple-100',
      iconClass: 'bg-purple-50 text-purple-600',
    },
    {
      label: 'Resolved',
      value: metrics.resolved ?? 0,
      badge: 'Completed',
      icon: IconCheckCircle,
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      iconClass: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Closed',
      value: metrics.closed ?? 0,
      badge: 'Verified & Done',
      icon: IconCheck,
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
      iconClass: 'bg-slate-100 text-slate-600',
    },
    {
      label: 'Critical',
      value: metrics.critical ?? 0,
      badge: 'Urgent Action',
      icon: IconAlertTriangle,
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-100',
      iconClass: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Avg MTTR',
      value: metrics.mttr_hours !== undefined ? `${metrics.mttr_hours}h` : '0h',
      badge: 'Agile Speed',
      icon: IconClock,
      badgeClass: 'bg-teal-50 text-teal-700 border-teal-100',
      iconClass: 'bg-teal-50 text-teal-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
      {cards.map((c, idx) => {
        const Icon = c.icon;
        return (
          <div
            key={idx}
            className="group relative bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between"
          >
            {/* Top row: Label & Icon */}
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                {c.label}
              </span>
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${c.iconClass}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Metric Value - Heroically Centered */}
            <div className="text-2xl sm:text-[26px] font-black text-slate-900 tracking-tight leading-none my-2.5 text-center group-hover:text-indigo-600 transition-colors font-mono">
              {c.value}
            </div>

            {/* Bottom: Centered Status Badge with NO truncation */}
            <div className="pt-2 border-t border-slate-100 text-center">
              <span className={`inline-block w-full py-0.5 px-1 rounded-md text-[10px] font-bold border text-center ${c.badgeClass}`}>
                {c.badge}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
