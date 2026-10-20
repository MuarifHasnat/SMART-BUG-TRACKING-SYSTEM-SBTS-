import React from 'react';
import { IconSparkles, IconClose, IconCheckCircle, IconClock } from '../common/Icons';

export default function SprintSummaryModal({ isOpen, onClose, sprintData = {} }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-fade-in"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-3xl shadow-elevated border border-slate-200/90 w-full max-w-xl p-6 sm:p-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <IconSparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">AI Sprint 1 Retrospective</h3>
              <p className="text-xs text-slate-400">Automated executive overview & release highlights</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
          <div className="p-3.5 bg-indigo-50/50 rounded-2xl border border-indigo-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block mb-1">
              Sprint Milestone Outcome
            </span>
            <p className="font-medium text-slate-800">
              The engineering team has successfully committed core architecture modules including real-time WebSocket state broadcasting, PostgreSQL relational schema, and role-based permissions.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl border border-emerald-100 bg-emerald-50/30">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block mb-0.5">
                Velocity Achievement
              </span>
              <span className="text-lg font-black text-emerald-800 font-mono">
                {sprintData.completed_story_points ?? 18} SP
              </span>
              <p className="text-[11px] text-emerald-600 mt-0.5">Verified defect fixes</p>
            </div>
            <div className="p-3 rounded-xl border border-indigo-100 bg-indigo-50/30">
              <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider block mb-0.5">
                Active Throughput
              </span>
              <span className="text-lg font-black text-indigo-800 font-mono">
                {sprintData.velocity ?? 3.4} SP/day
              </span>
              <p className="text-[11px] text-indigo-600 mt-0.5">Agile team pace</p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
              Key Recommendations for Next Sprint
            </span>
            <ul className="space-y-1.5 text-slate-600 list-disc list-inside">
              <li>Increase automated test coverage on WebSocket reconnection fallbacks.</li>
              <li>Encourage early code review cycles to eliminate IN_REVIEW bottlenecks.</li>
              <li>Schedule sprint retrospective session with QA leads.</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-card transition cursor-pointer"
          >
            Close Retrospective
          </button>
        </div>
      </div>
    </div>
  );
}
