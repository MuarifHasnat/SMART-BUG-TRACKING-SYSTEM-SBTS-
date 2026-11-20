import React from 'react';
import { IconBug, IconClock } from './Icons';

export default function LoadingPage({ message = 'Loading SBTS Workspace…', subtext = 'Synchronizing real-time defect telemetry and agile state' }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-blue-50/30 flex flex-col items-center justify-center p-4">
      <div className="bg-white/90 backdrop-blur-xl border border-slate-200/90 shadow-elevated rounded-3xl p-8 sm:p-10 max-w-sm w-full text-center animate-fade-in relative overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-b-full shadow-md" />

        {/* Pulsing SBTS Icon Logo */}
        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-700 text-white flex items-center justify-center mx-auto shadow-xl shadow-indigo-500/25 mb-5 group">
          <IconBug className="w-8 h-8 animate-pulse" />
          <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 ring-2 ring-white animate-ping" />
        </div>

        {/* App Title */}
        <div className="flex items-center justify-center gap-1.5 mb-2">
          <span className="font-black text-sm tracking-wider text-slate-900">SBTS</span>
          <span className="text-[10px] font-black px-1.5 py-0.2 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 uppercase tracking-widest">
            ENTERPRISE
          </span>
        </div>

        {/* Loading Message */}
        <h3 className="text-base font-bold text-slate-900 tracking-tight">
          {message}
        </h3>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          {subtext}
        </p>

        {/* Progress Bar / Spinner */}
        <div className="mt-6 flex items-center justify-center gap-2">
          <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold text-indigo-600">Please wait…</span>
        </div>
      </div>
    </div>
  );
}
