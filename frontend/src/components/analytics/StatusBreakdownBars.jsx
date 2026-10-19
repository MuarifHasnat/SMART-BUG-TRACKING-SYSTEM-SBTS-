import React from 'react';

export default function StatusBreakdownBars({ metrics = {} }) {
  const total = metrics.total || 0;

  const items = [
    { label: 'Open', count: metrics.open || 0, color: 'bg-blue-500', textColor: 'text-blue-700', bgBadge: 'bg-blue-50' },
    { label: 'In Progress', count: metrics.in_progress || 0, color: 'bg-amber-500', textColor: 'text-amber-700', bgBadge: 'bg-amber-50' },
    { label: 'In Review', count: metrics.in_review || 0, color: 'bg-purple-500', textColor: 'text-purple-700', bgBadge: 'bg-purple-50' },
    { label: 'Resolved', count: metrics.resolved || 0, color: 'bg-emerald-500', textColor: 'text-emerald-700', bgBadge: 'bg-emerald-50' },
    { label: 'Closed', count: metrics.closed || 0, color: 'bg-slate-400', textColor: 'text-slate-600', bgBadge: 'bg-slate-100' },
  ];

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">Sprint Status Distribution</h3>
        <span className="text-xs text-slate-500 font-medium">{total} Total Issues</span>
      </div>

      {/* Multi-segmented single bar */}
      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
        {items.map((item, idx) => {
          const pct = total > 0 ? (item.count / total) * 100 : 0;
          if (pct === 0) return null;
          return (
            <div
              key={idx}
              style={{ width: `${pct}%` }}
              className={`${item.color} h-full transition-all duration-500`}
              title={`${item.label}: ${item.count} (${Math.round(pct)}%)`}
            />
          );
        })}
      </div>

      {/* Individual status breakdown rows */}
      <div className="space-y-2.5 pt-1">
        {items.map((item, idx) => {
          const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
          return (
            <div key={idx} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                <span className="font-semibold text-slate-700">{item.label}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-slate-400 font-mono text-[11px]">{pct}%</span>
                <span className={`font-bold px-2 py-0.5 rounded-md ${item.bgBadge} ${item.textColor} text-[11px]`}>
                  {item.count}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
