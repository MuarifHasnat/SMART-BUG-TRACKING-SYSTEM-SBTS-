import React, { useEffect, useState, useCallback } from 'react';
import { useProject } from '../context/ProjectContext';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import BurndownChart from '../components/analytics/BurndownChart';
import StatusBreakdownBars from '../components/analytics/StatusBreakdownBars';
import ExportPdfButton from '../components/analytics/ExportPdfButton';
import ExportCsvButton from '../components/analytics/ExportCsvButton';
import { fetchBurndown, fetchDashboard } from '../services/analyticsService';
import { appCache } from '../services/cache';
import { IconDashboard, IconClock, IconAnalytics, IconCheckCircle, IconFlame } from '../components/common/Icons';

const getPersistedData = (key) => {
  const mem = appCache.get(key);
  if (mem) return mem;
  try {
    const raw = localStorage.getItem(`sbts_${key}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed) {
        appCache.set(key, parsed);
        return parsed;
      }
    }
  } catch {}
  return null;
};

const setPersistedData = (key, data) => {
  if (!data) return;
  appCache.set(key, data);
  try {
    localStorage.setItem(`sbts_${key}`, JSON.stringify(data));
  } catch {}
};

export default function AnalyticsPage() {
  const { activeProjectId, activeProject } = useProject();

  const cachedBurndown = activeProjectId ? getPersistedData(`burndown_${activeProjectId}`) : null;
  const cachedDashboard = activeProjectId ? getPersistedData(`dashboard_${activeProjectId}`) : null;
  const hasCached = Boolean(cachedBurndown || cachedDashboard);

  const [burndown, setBurndown] = useState(() => cachedBurndown || null);
  const [dashboard, setDashboard] = useState(() => cachedDashboard || null);
  const [loading, setLoading] = useState(Boolean(activeProjectId && !hasCached));
  const [loadError, setLoadError] = useState(null);

  const loadAnalytics = useCallback((isBackground = false) => {
    if (!activeProjectId) {
      setLoading(false);
      return;
    }
    const currentCached = getPersistedData(`burndown_${activeProjectId}`) || getPersistedData(`dashboard_${activeProjectId}`);
    if (!isBackground && !currentCached) {
      setLoading(true);
    }
    setLoadError(null);
    Promise.all([fetchBurndown(activeProjectId), fetchDashboard(activeProjectId)])
      .then(([bRes, dRes]) => {
        setBurndown(bRes);
        setDashboard(dRes);
        setPersistedData(`burndown_${activeProjectId}`, bRes);
        setPersistedData(`dashboard_${activeProjectId}`, dRes);
      })
      .catch((err) => {
        console.error('Failed to load analytics:', err);
        if (!isBackground) setLoadError(err.message || 'Failed to calculate sprint analytics');
      })
      .finally(() => setLoading(false));
  }, [activeProjectId]);

  useEffect(() => {
    if (!activeProjectId) {
      setLoading(false);
      return;
    }
    const bCached = getPersistedData(`burndown_${activeProjectId}`);
    const dCached = getPersistedData(`dashboard_${activeProjectId}`);
    if (bCached || dCached) {
      if (bCached) setBurndown(bCached);
      if (dCached) setDashboard(dCached);
      setLoading(false);
      loadAnalytics(true);
    } else {
      loadAnalytics(false);
    }
  }, [activeProjectId, loadAnalytics]);

  if (!activeProjectId) {
    return (
      <div className="p-8 flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center shadow-card">
          <h2 className="text-base font-bold text-slate-900">No project selected</h2>
          <p className="mt-2 text-sm text-slate-600">Please choose an active project to view sprint analytics and velocity.</p>
        </div>
      </div>
    );
  }

  if (loading && !burndown && !dashboard) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6 animate-pulse">
        {/* Header skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-2">
            <div className="h-6 w-52 bg-slate-200 rounded-lg" />
            <div className="h-4 w-80 bg-slate-100 rounded-lg" />
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-24 bg-slate-200 rounded-xl" />
            <div className="h-9 w-24 bg-slate-200 rounded-xl" />
            <div className="h-9 w-36 bg-slate-200 rounded-xl" />
          </div>
        </div>

        {/* 5 KPI metrics skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((card) => (
            <div key={card} className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-card space-y-2">
              <div className="h-3 w-20 bg-slate-200 rounded" />
              <div className="h-7 w-24 bg-slate-200 rounded-lg" />
              <div className="h-3 w-32 bg-slate-100 rounded" />
            </div>
          ))}
        </div>

        {/* Burndown chart card skeleton */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card space-y-4">
          <div className="flex justify-between items-center">
            <div className="space-y-1.5">
              <div className="h-4 w-48 bg-slate-200 rounded" />
              <div className="h-3 w-64 bg-slate-100 rounded" />
            </div>
            <div className="h-6 w-32 bg-slate-100 rounded-full" />
          </div>
          <div className="h-64 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center">
            <div className="h-32 w-3/4 border-b-2 border-l-2 border-slate-200" />
          </div>
        </div>

        {/* Status breakdown skeleton */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card space-y-3">
          <div className="h-4 w-40 bg-slate-200 rounded" />
          <div className="h-3 w-56 bg-slate-100 rounded" />
          <div className="h-8 bg-slate-100 rounded-xl" />
        </div>
      </div>
    );
  }

  if (loadError && !burndown && !dashboard) {
    return (
      <div className="p-8 flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-rose-50/80 p-6 text-center shadow-card">
          <h2 className="text-base font-bold text-slate-900">Failed to load analytics</h2>
          <p className="mt-2 text-sm text-slate-600">{loadError}</p>
          <button
            type="button"
            onClick={() => loadAnalytics(false)}
            className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition"
          >
            Retry Loading Analytics
          </button>
        </div>
      </div>
    );
  }

  const totalPoints = burndown?.total_story_points || 0;
  const completedPoints = burndown?.completed_story_points || 0;
  const remainingPoints = burndown?.remaining_story_points || 0;
  const velocity = burndown?.velocity || 0;
  const completionRate = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6">
      <WorkspaceHeader
        title={`${activeProject?.name || 'Sprint'} · Analytics & Reports`}
        subtitle={`Agile sprint burndown velocity and completion metrics for ${activeProject?.name || 'Active Project'} (${activeProject?.key || 'PROJ'})`}
        action={
          <div className="flex items-center gap-2">
            <ExportCsvButton projectId={activeProjectId} />
            <ExportPdfButton projectId={activeProjectId} />
          </div>
        }
      />

      {/* KPI Velocity Counters */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* Total scope */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-card hover:shadow-card-hover transition">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Total Scope
          </span>
          <div className="text-2xl font-black text-slate-900 tracking-tight font-mono">
            {totalPoints} <span className="text-xs font-bold text-slate-400">SP</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Committed sprint capacity</span>
        </div>

        {/* Completed */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-200/80 shadow-card hover:shadow-card-hover transition">
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block mb-1">
            Completed
          </span>
          <div className="text-2xl font-black text-emerald-700 tracking-tight font-mono">
            {completedPoints} <span className="text-xs font-bold text-emerald-500">SP</span>
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">
            {completionRate}% finished
          </span>
        </div>

        {/* Remaining */}
        <div className="bg-white p-5 rounded-2xl border border-rose-200/80 shadow-card hover:shadow-card-hover transition">
          <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider block mb-1">
            Remaining Scope
          </span>
          <div className="text-2xl font-black text-rose-700 tracking-tight font-mono">
            {remainingPoints} <span className="text-xs font-bold text-rose-500">SP</span>
          </div>
          <span className="text-[11px] text-rose-600 font-semibold mt-1 block">
            {totalPoints > 0 ? Math.round((remainingPoints / totalPoints) * 100) : 0}% left
          </span>
        </div>

        {/* Velocity */}
        <div className="bg-white p-5 rounded-2xl border border-indigo-200/80 shadow-card hover:shadow-card-hover transition">
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block mb-1">
            Velocity
          </span>
          <div className="text-2xl font-black text-indigo-700 tracking-tight font-mono">
            {velocity} <span className="text-xs font-bold text-indigo-400">SP/day</span>
          </div>
          <span className="text-[11px] text-indigo-600 font-semibold mt-1 block">
            Rolling delivery speed
          </span>
        </div>

        {/* Active Blockers */}
        <div className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-card hover:shadow-card-hover transition col-span-2 md:col-span-1">
          <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider block mb-1">
            Critical Bugs
          </span>
          <div className="text-2xl font-black text-amber-700 tracking-tight font-mono">
            {dashboard?.metrics?.critical || 0}
          </div>
          <span className="text-[11px] text-amber-600 font-semibold mt-1 block">
            P0 triage priorities
          </span>
        </div>
      </div>

      {/* Burndown Chart Card */}
      <BurndownChart burndownData={burndown || {}} />

      {/* Status Breakdown Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900 tracking-tight">
            Defect Status Distribution
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Active defect allocation across SDLC review states
          </p>
        </div>
        <StatusBreakdownBars metrics={dashboard?.metrics || {}} />
      </div>
    </div>
  );
}
