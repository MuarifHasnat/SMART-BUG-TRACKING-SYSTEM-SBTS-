import React, { useState, useEffect } from 'react';
import { fetchSystemHealth } from '../../services/analyticsService';
import {
  IconClock,
  IconCheckCircle,
  IconAlertTriangle,
  IconSparkles,
} from '../common/Icons';

export default function SystemDiagnosticsModal({ isOpen, onClose }) {
  const [healthData, setHealthData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadHealth = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchSystemHealth();
      setHealthData(res);
    } catch (err) {
      setError(err.message || 'Failed to connect to DevOps diagnostics API');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadHealth();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const db = healthData?.database || {};
  const runtime = healthData?.runtime || {};
  const counts = healthData?.counts || {};
  const isHealthy = healthData?.status === 'healthy';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200/90 overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <IconSparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Cloud & DevOps Diagnostics
                {isHealthy ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Online
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                    Degraded
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500">Live platform infrastructure & Supabase PostgreSQL health monitoring</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 flex items-center justify-center transition cursor-pointer text-lg font-bold"
          >
            ×
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {loading && !healthData ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400">
              <IconClock className="w-6 h-6 animate-spin text-indigo-600 mb-2" />
              <p className="text-xs font-semibold text-slate-600">Probing cloud cluster & database latency…</p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              <div className="flex items-center gap-2 font-bold mb-1">
                <IconAlertTriangle className="w-4 h-4 text-rose-600" />
                Connection Error
              </div>
              <p>{error}</p>
            </div>
          ) : (
            <>
              {/* Cloud Database Tier Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/50 via-white to-sky-50/30 border border-indigo-100">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm" />
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                      Supabase Cloud PostgreSQL
                    </span>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-white border border-indigo-200/60 font-bold text-indigo-700">
                    Latency: {db.latency_ms ?? 0} ms
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/70">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Connection State</span>
                    <span className="font-bold text-emerald-600 flex items-center gap-1 mt-0.5">
                      <IconCheckCircle className="w-3.5 h-3.5" />
                      {db.connected ? 'Operational' : 'Disconnected'}
                    </span>
                  </div>
                  <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/70">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">SQL Driver</span>
                    <span className="font-bold text-slate-800 font-mono mt-0.5 block">{db.driver ?? 'pgsql'}</span>
                  </div>
                  <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/70 col-span-2 sm:col-span-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Database Target</span>
                    <span className="font-bold text-slate-800 font-mono truncate mt-0.5 block">{db.database ?? 'postgres'}</span>
                  </div>
                </div>

                <div className="mt-2.5 text-[11px] font-mono text-slate-500 bg-white/60 px-3 py-1.5 rounded-lg border border-slate-200/50 truncate">
                  Host: {db.host ?? 'aws-0-ap-northeast-2.pooler.supabase.com'}
                </div>
              </div>

              {/* PHP Runtime & Memory Grid */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Runtime Infrastructure</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">PHP Runtime</span>
                    <span className="font-bold text-slate-800 font-mono text-sm mt-0.5 block">{runtime.php_version ?? '8.4.10'}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Laravel Framework</span>
                    <span className="font-bold text-slate-800 font-mono text-sm mt-0.5 block">{runtime.laravel_version ?? '11.x'}</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Memory Allocated</span>
                    <span className="font-bold text-slate-800 font-mono text-sm mt-0.5 block">{runtime.memory_usage_mb ?? '0'} MB</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Peak Memory</span>
                    <span className="font-bold text-slate-800 font-mono text-sm mt-0.5 block">{runtime.peak_memory_mb ?? '0'} MB</span>
                  </div>
                </div>
              </div>

              {/* Data Store Volume */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Platform Entity Volume</h4>
                <div className="grid grid-cols-3 gap-2.5 text-xs text-center">
                  <div className="p-3 rounded-2xl bg-indigo-50/50 border border-indigo-100">
                    <span className="text-lg font-black text-indigo-700 font-mono block">{counts.issues ?? 0}</span>
                    <span className="text-[10px] uppercase font-bold text-indigo-900/70">Defects Tracked</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                    <span className="text-lg font-black text-emerald-700 font-mono block">{counts.users ?? 0}</span>
                    <span className="text-[10px] uppercase font-bold text-emerald-900/70">Active Users</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-purple-50/50 border border-purple-100">
                    <span className="text-lg font-black text-purple-700 font-mono block">{counts.projects ?? 0}</span>
                    <span className="text-[10px] uppercase font-bold text-purple-900/70">Projects</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={loadHealth}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition cursor-pointer disabled:opacity-50"
          >
            <IconClock className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : 'text-slate-500'}`} />
            <span>Re-probe Health</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-bold rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition cursor-pointer"
          >
            Close Diagnostics
          </button>
        </div>
      </div>
    </div>
  );
}
