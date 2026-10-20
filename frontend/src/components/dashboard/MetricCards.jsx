import React from 'react';
import {
  IconBug,
  IconClock,
  IconCheckCircle,
  IconAlertTriangle,
  IconKanban,
  IconSparkles,
} from '../common/Icons';

export default function MetricCards({ metrics = {} }) {
  const cards = [
    {
      label: 'Total Issues',
      value: metrics.total ?? 0,
      subtext: 'Active sprint scope',
      badge: 'All Items',
      accentColor: 'indigo',
      icon: IconBug,
      cardBg: 'bg-white',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-100',
      iconClass: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Open',
      value: metrics.open ?? 0,
      subtext: 'Awaiting triage',
      badge: 'Backlog',
      accentColor: 'sky',
      icon: IconKanban,
      cardBg: 'bg-white',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-100',
      iconClass: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'In Progress',
      value: metrics.in_progress ?? 0,
      subtext: 'Active engineering',
      badge: 'Active Work',
      accentColor: 'amber',
      icon: IconClock,
      cardBg: 'bg-white',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-100',
      iconClass: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'In Review',
      value: metrics.in_review ?? 0,
      subtext: 'Code & QA review',
      badge: 'Verification',
      accentColor: 'purple',
      icon: IconSparkles,
      cardBg: 'bg-white',
      badgeClass: 'bg-purple-50 text-purple-700 border-purple-100',
      iconClass: 'bg-purple-50 text-purple-600',
    },
    {
      label: 'Resolved',
      value: metrics.resolved ?? 0,
      subtext: 'Closed & verified',
      badge: 'Completed',
      accentColor: 'emerald',
      icon: IconCheckCircle,
      cardBg: 'bg-white',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      iconClass: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Critical Priority',
      value: metrics.critical ?? 0,
      subtext: 'Immediate action',
      badge: 'Urgent',
      accentColor: 'rose',
      icon: IconAlertTriangle,
      cardBg: 'bg-white',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-100',
      iconClass: 'bg-rose-50 text-rose-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-6">
      {cards.map((c, idx) => {
        const Icon = c.icon;
        return (
          <div
            key={idx}
            className="group relative bg-white p-4 rounded-2xl border border-slate-200/90 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 overflow-hidden"
          >
            {/* Top row: Label & Icon */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
                {c.label}
              </span>
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${c.iconClass}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Metric Value */}
            <div className="text-2xl font-black text-slate-900 tracking-tight leading-none mb-1.5">
              {c.value}
            </div>

            {/* Subtext and Badge */}
            <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100">
              <span className="text-slate-400 truncate">{c.subtext}</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${c.badgeClass}`}>
                {c.badge}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
