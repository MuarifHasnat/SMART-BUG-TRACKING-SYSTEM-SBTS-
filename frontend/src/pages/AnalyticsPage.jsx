import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useProject } from '../context/ProjectContext';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import BurndownChart from '../components/analytics/BurndownChart';
import StatusBreakdownBars from '../components/analytics/StatusBreakdownBars';
import ExportPdfButton from '../components/analytics/ExportPdfButton';
import ExportCsvButton from '../components/analytics/ExportCsvButton';
import { fetchBurndown, fetchDashboard } from '../services/analyticsService';
import { appCache } from '../services/cache';
import { IconDashboard, IconClock, IconAnalytics, IconCheckCircle, IconFlame, IconArrowLeft } from '../components/common/Icons';

export default function AnalyticsPage() {
  const { activeProjectId, activeProject } = useProject();

  const cachedBurndown = activeProjectId ? appCache.get(`burndown_${activeProjectId}`) : null;
  const cachedDashboard = activeProjectId ? appCache.get(`dashboard_${activeProjectId}`) : null;
  const hasCached = Boolean(cachedBurndown);

  const [burndown, setBurndown] = useState(() => cachedBurndown || null);
  const [dashboard, setDashboard] = useState(() => cachedDashboard || null);
  const [loading, setLoading] = useState(!hasCached);

  const loadAnalytics = useCallback((isBackground = false) => {
    if (!activeProjectId) return;
    const currentCached = appCache.get(`burndown_${activeProjectId}`);
    if (!isBackground && !currentCached) {
      setLoading(true);
    }
    Promise.all([fetchBurndown(activeProjectId), fetchDashboard(activeProjectId)])
      .then(([bRes, dRes]) => {
        setBurndown(bRes);
        setDashboard(dRes);
        appCache.set(`burndown_${activeProjectId}`, bRes);
        appCache.set(`dashboard_${activeProjectId}`, dRes);
      })
      .catch((err) => console.error('Failed to load analytics:', err))
      .finally(() => setLoading(false));
  }, [activeProjectId]);

  useEffect(() => {
    if (!activeProjectId) return;
    const bCached = appCache.get(`burndown_${activeProjectId}`);
    const dCached = appCache.get(`dashboard_${activeProjectId}`);
    if (bCached) {
      setBurndown(bCached);
      if (dCached) setDashboard(dCached);
      setLoading(false);
      loadAnalytics(true);
    } else {
      loadAnalytics(false);
    }
  }, [activeProjectId, loadAnalytics]);

  if (loading && !burndown && !dashboard) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] text-slate-500 font-medium">
        <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center animate-spin mb-3">
          <IconClock className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-slate-700">Loading Sprint Analytics for {activeProject?.name || 'Project'}...</p>
        <span className="text-xs text-slate-400 mt-1">Calculating burndown velocity & completion metrics</span>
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
            <Link
              to="/board"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition cursor-pointer shadow-2xs"
            >
              <IconArrowLeft className="w-3.5 h-3.5 text-slate-500" />
              <span>Back to Kanban Board</span>
            </Link>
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
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Sprint Burndown Trajectory
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Ideal linear burn rate vs actual remaining story points (10-day agile cycle)
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-slate-300 rounded-full inline-block" />
              <span className="text-slate-500">Ideal Guideline</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-1 bg-indigo-600 rounded-full inline-block" />
              <span className="text-indigo-600 font-bold">Actual Burn</span>
            </div>
          </div>
        </div>

        <div className="h-72 w-full pt-4">
          <BurndownChart data={burndown?.days || []} />
        </div>
      </div>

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
