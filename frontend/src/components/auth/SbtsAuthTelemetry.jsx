import React from 'react';

/**
 * 3D Perspective Stage Panels for SBTS
 * Built strictly with real SBTS models (Project, Issue, ActivityLog, UserRole, IssueStatus)
 * - Left 3D Panel: Live Kanban Sprint Board & Real Issue Cards
 * - Right 3D Panel: Team RBAC Hierarchy & Real-time Activity Log
 */

export function SbtsLeftPerspectivePanel({ className = '' }) {
  return (
    <div
      className={`[transform:perspective(1200px)_rotateY(14deg)_scale(0.96)] hover:[transform:perspective(1200px)_rotateY(4deg)_scale(1)_translateY(-8px)] transition-all duration-500 ease-out select-none cursor-default group ${className}`}
    >
      {/* Outer Card with Glassmorphic Rim */}
      <div className="relative bg-white/85 backdrop-blur-2xl border border-slate-200/90 shadow-[0_25px_50px_-12px_rgba(79,70,229,0.15)] group-hover:shadow-[0_35px_65px_-12px_rgba(79,70,229,0.25)] rounded-3xl p-5 xl:p-6 ring-1 ring-slate-900/5 transition-all duration-500">
        
        {/* Soft Backlight Accent */}
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

        {/* Project & Sprint Header */}
        <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-black text-xs flex items-center justify-center shadow-md shadow-indigo-500/25">
              SBTS
            </div>
            <div>
              <h3 className="text-xs font-black text-slate-900 tracking-tight">Sprint Kanban Board</h3>
              <p className="text-[10px] text-slate-400 font-medium">Real-time Sprint Tracking</p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Reverb Sync
          </span>
        </div>

        {/* Kanban Columns Status Count (Real IssueStatus Enum) */}
        <div className="grid grid-cols-4 gap-1.5 mb-4 text-center">
          <div className="bg-slate-50 border border-slate-200/70 rounded-xl py-2 px-1">
            <span className="text-[8px] font-black text-slate-400 block tracking-wider">OPEN</span>
            <span className="text-xs font-black text-slate-800">4</span>
          </div>
          <div className="bg-blue-50/70 border border-blue-200/60 rounded-xl py-2 px-1">
            <span className="text-[8px] font-black text-blue-600 block tracking-wider">IN_DEV</span>
            <span className="text-xs font-black text-blue-800">3</span>
          </div>
          <div className="bg-purple-50/70 border border-purple-200/60 rounded-xl py-2 px-1">
            <span className="text-[8px] font-black text-purple-600 block tracking-wider">REVIEW</span>
            <span className="text-xs font-black text-purple-800">2</span>
          </div>
          <div className="bg-emerald-50/70 border border-emerald-200/60 rounded-xl py-2 px-1">
            <span className="text-[8px] font-black text-emerald-600 block tracking-wider">DONE</span>
            <span className="text-xs font-black text-emerald-800">12</span>
          </div>
        </div>

        {/* Real Issue Card 1 */}
        <div className="bg-white/95 rounded-2xl p-3.5 border border-slate-200/80 shadow-xs mb-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
              SBTS-14
            </span>
            <span className="text-[9px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100 flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-rose-500" />
              CRITICAL
            </span>
          </div>
          <p className="text-xs font-bold text-slate-800 leading-snug">
            Fix JWT auth token refresh cycle failing on idle timeout
          </p>
          <div className="flex items-center justify-between pt-1 text-[10px] border-t border-slate-100">
            <span className="text-slate-500 font-medium">Assignee: Developer</span>
            <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
              5 Story Points
            </span>
          </div>
        </div>

        {/* Real Issue Card 2 */}
        <div className="bg-slate-50/80 rounded-2xl p-3.5 border border-slate-200/70 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono font-bold text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200">
              SBTS-22
            </span>
            <span className="text-[9px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
              MEDIUM
            </span>
          </div>
          <p className="text-xs font-bold text-slate-700 leading-snug">
            Sprint burndown calculation excludes closed backlog items
          </p>
          <div className="flex items-center justify-between pt-1 text-[10px]">
            <span className="text-slate-500 font-medium">Assignee: QA Tester</span>
            <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
              IN_REVIEW
            </span>
          </div>
        </div>

        {/* Realtime WebSocket Footer */}
        <div className="flex items-center justify-between mt-3.5 pt-3 border-t border-slate-100 text-[10px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
            Laravel Echo Active
          </span>
          <span className="font-semibold text-slate-600">Zero Latency Sync</span>
        </div>
      </div>
    </div>
  );
}

export function SbtsRightPerspectivePanel({ className = '' }) {
  return (
    <div
      className={`[transform:perspective(1200px)_rotateY(-14deg)_scale(0.96)] hover:[transform:perspective(1200px)_rotateY(-4deg)_scale(1)_translateY(-8px)] transition-all duration-500 ease-out select-none cursor-default group ${className}`}
    >
      {/* Outer Card with Glassmorphic Rim */}
      <div className="relative bg-white/85 backdrop-blur-2xl border border-slate-200/90 shadow-[0_25px_50px_-12px_rgba(139,92,246,0.15)] group-hover:shadow-[0_35px_65px_-12px_rgba(139,92,246,0.25)] rounded-3xl p-5 xl:p-6 ring-1 ring-slate-900/5 transition-all duration-500">
        
        {/* Soft Backlight Accent */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-violet-500/15 rounded-full blur-2xl pointer-events-none" />

        {/* Header: Project Team & Roles */}
        <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-100">
          <div>
            <h3 className="text-xs font-black text-slate-900 tracking-tight">Team Roles & Activity</h3>
            <p className="text-[10px] text-slate-400 font-medium">Role-Based Access Control</p>
          </div>
          <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
            4 Active Roles
          </span>
        </div>

        {/* Real Roles List from UserRole Enum */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-white border border-slate-200/70 shadow-2xs text-xs">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 font-black text-[9px] flex items-center justify-center">
                PM
              </span>
              <div>
                <span className="font-bold text-slate-800 block leading-tight">PROJECT_MANAGER</span>
                <span className="text-[9px] text-slate-400">Sprint Lead & Team Setup</span>
              </div>
            </div>
            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">Lead</span>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-white border border-slate-200/70 shadow-2xs text-xs">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 font-black text-[9px] flex items-center justify-center">
                DEV
              </span>
              <div>
                <span className="font-bold text-slate-800 block leading-tight">DEVELOPER</span>
                <span className="text-[9px] text-slate-400">Code Fix & Board Movement</span>
              </div>
            </div>
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">Core</span>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-white border border-slate-200/70 shadow-2xs text-xs">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 font-black text-[9px] flex items-center justify-center">
                QA
              </span>
              <div>
                <span className="font-bold text-slate-800 block leading-tight">QA_TESTER</span>
                <span className="text-[9px] text-slate-400">Defect Reporting & Verification</span>
              </div>
            </div>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">Tester</span>
          </div>
        </div>

        {/* Real Activity Stream Preview (ActivityLog Model) */}
        <div className="bg-slate-50/80 rounded-2xl p-3 border border-slate-200/70 space-y-2">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">
            Recent Activity Log
          </span>
          <div className="space-y-1.5 text-[11px]">
            <div className="flex items-center gap-2 text-slate-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="font-semibold text-slate-900">Developer</span>
              <span className="text-slate-400 text-[10px]">resolved SBTS-18</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              <span className="font-semibold text-slate-900">QA Tester</span>
              <span className="text-slate-400 text-[10px]">created SBTS-25</span>
            </div>
          </div>
        </div>

        {/* Database Footer */}
        <div className="flex items-center justify-between mt-3.5 pt-3 border-t border-slate-100 text-[10px] text-slate-400">
          <span>PostgreSQL Pooler</span>
          <span className="font-semibold text-emerald-600 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Supabase Active
          </span>
        </div>
      </div>
    </div>
  );
}
