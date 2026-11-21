import React from 'react';
import { IconAlertTriangle, IconSparkles } from '../common/Icons';

export default function SeverityBreakdownChart({ breakdown = {}, total = 0, className = '' }) {
  const critical = breakdown?.critical?.count ?? 0;
  const criticalPct = breakdown?.critical?.percentage ?? 0;

  const high = breakdown?.high?.count ?? 0;
  const highPct = breakdown?.high?.percentage ?? 0;

  const medium = breakdown?.medium?.count ?? 0;
  const mediumPct = breakdown?.medium?.percentage ?? 0;

  const low = breakdown?.low?.count ?? 0;
  const lowPct = breakdown?.low?.percentage ?? 0;

  const displayTotal = total > 0 ? total : (critical + high + medium + low);

  // Quality Health Index: Higher is better (penalizes critical and high bugs)
  const healthIndex = displayTotal > 0
    ? Math.max(0, Math.min(100, Math.round(100 - ((critical * 20 + high * 10 + medium * 5) / (displayTotal || 1)))))
    : 100;

  return (
    <div className={`bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">Defect Severity & Risk Distribution</h3>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-600">
              {displayTotal} {displayTotal === 1 ? 'Defect' : 'Defects'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Priority segmentation across the active sprint backlog</p>
        </div>

        {/* Health Index Score Badge */}
        <div className="text-right">
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200/80">
            <IconSparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span className="text-[11px] font-semibold text-slate-500">Quality Index:</span>
            <span className={`text-xs font-bold font-mono ${healthIndex >= 80 ? 'text-emerald-600' : healthIndex >= 60 ? 'text-amber-600' : 'text-rose-600'}`}>
              {healthIndex}%
            </span>
          </div>
        </div>
      </div>

      {/* Multi-segment Stacked Progress Bar */}
      <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex mb-4">
        {criticalPct > 0 && (
          <div
            style={{ width: `${criticalPct}%` }}
            className="bg-rose-500 hover:bg-rose-600 transition-all duration-300 relative group cursor-pointer"
            title={`Critical: ${critical} (${criticalPct}%)`}
          />
        )}
        {highPct > 0 && (
          <div
            style={{ width: `${highPct}%` }}
            className="bg-amber-500 hover:bg-amber-600 transition-all duration-300 relative group cursor-pointer"
            title={`High: ${high} (${highPct}%)`}
          />
        )}
        {mediumPct > 0 && (
          <div
            style={{ width: `${mediumPct}%` }}
            className="bg-indigo-500 hover:bg-indigo-600 transition-all duration-300 relative group cursor-pointer"
            title={`Medium: ${medium} (${mediumPct}%)`}
          />
        )}
        {lowPct > 0 && (
          <div
            style={{ width: `${lowPct}%` }}
            className="bg-slate-400 hover:bg-slate-500 transition-all duration-300 relative group cursor-pointer"
            title={`Low: ${low} (${lowPct}%)`}
          />
        )}
      </div>

      {/* Legend / Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-rose-50/50 border border-rose-100 flex flex-col items-center justify-between text-center">
          <div className="flex items-center justify-center gap-1.5 text-rose-700">
            <IconAlertTriangle className="w-3.5 h-3.5 text-rose-500" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Critical</span>
          </div>
          <div className="my-1.5 flex items-baseline justify-center gap-1.5 text-center">
            <span className="text-xl font-black text-rose-900 font-mono">{critical}</span>
            <span className="text-xs font-semibold text-rose-600">({criticalPct}%)</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-100 flex flex-col items-center justify-between text-center">
          <div className="flex items-center justify-center gap-1.5 text-amber-700">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="text-[11px] font-bold uppercase tracking-wider">High</span>
          </div>
          <div className="my-1.5 flex items-baseline justify-center gap-1.5 text-center">
            <span className="text-xl font-black text-amber-900 font-mono">{high}</span>
            <span className="text-xs font-semibold text-amber-600">({highPct}%)</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100 flex flex-col items-center justify-between text-center">
          <div className="flex items-center justify-center gap-1.5 text-indigo-700">
            <div className="w-2 h-2 rounded-full bg-indigo-500" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Medium</span>
          </div>
          <div className="my-1.5 flex items-baseline justify-center gap-1.5 text-center">
            <span className="text-xl font-black text-indigo-900 font-mono">{medium}</span>
            <span className="text-xs font-semibold text-indigo-600">({mediumPct}%)</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col items-center justify-between text-center">
          <div className="flex items-center justify-center gap-1.5 text-slate-700">
            <div className="w-2 h-2 rounded-full bg-slate-400" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Low</span>
          </div>
          <div className="my-1.5 flex items-baseline justify-center gap-1.5 text-center">
            <span className="text-xl font-black text-slate-800 font-mono">{low}</span>
            <span className="text-xs font-semibold text-slate-500">({lowPct}%)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
