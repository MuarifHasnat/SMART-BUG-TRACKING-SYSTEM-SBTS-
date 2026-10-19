import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import BurndownChart from '../components/analytics/BurndownChart';
import StatusBreakdownBars from '../components/analytics/StatusBreakdownBars';
import ExportPdfButton from '../components/analytics/ExportPdfButton';
import { fetchBurndown, fetchDashboard } from '../services/analyticsService';

export default function AnalyticsPage() {
  const [burndown, setBurndown] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchBurndown(1), fetchDashboard(1)])
      .then(([bRes, dRes]) => {
        setBurndown(bRes);
        setDashboard(dRes);
      })
      .catch((err) => console.error('Failed to load analytics:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen text-slate-500 font-medium">
        <div className="flex items-center gap-2">
          <span className="animate-spin text-lg">⏳</span> Loading sprint analytics...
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
    <div className="p-6 md:p-8 bg-slate-50 min-h-screen">
      <WorkspaceHeader
        title="Sprint Analytics & Reports"
        subtitle="Agile sprint burndown velocity, completion metrics, and export center"
        action={
          <div className="flex items-center gap-2">
            <ExportPdfButton projectId={1} />
            <Link
              to="/dashboard"
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition"
            >
              Overview
            </Link>
          </div>
        }
      />

      {/* KPI Velocity Counters */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5 mb-6">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Total Points
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1.5">{totalPoints} SP</div>
          <span className="text-[10px] text-slate-400">Total estimated sprint scope</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-xs">
          <span className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider">
            Completed
          </span>
          <div className="text-2xl font-black text-emerald-700 mt-1.5">{completedPoints} SP</div>
          <span className="text-[10px] text-emerald-600">{completionRate}% finished</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-rose-200 bg-rose-50/20 shadow-xs">
          <span className="text-[11px] font-semibold text-rose-600 uppercase tracking-wider">
            Remaining
          </span>
          <div className="text-2xl font-black text-rose-700 mt-1.5">{remainingPoints} SP</div>
          <span className="text-[10px] text-rose-600">Pending verification</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-200 bg-blue-50/20 shadow-xs">
          <span className="text-[11px] font-semibold text-blue-600 uppercase tracking-wider">
            Sprint Velocity
          </span>
          <div className="text-2xl font-black text-blue-700 mt-1.5">{velocity}</div>
          <span className="text-[10px] text-blue-600">Story points / day</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-purple-200 bg-purple-50/20 shadow-xs col-span-2 md:col-span-1">
          <span className="text-[11px] font-semibold text-purple-600 uppercase tracking-wider">
            Sprint Health
          </span>
          <div className="text-2xl font-black text-purple-700 mt-1.5">
            {completionRate > 50 ? '🟢 On Track' : '🟡 In Flight'}
          </div>
          <span className="text-[10px] text-purple-600">Target completion rate</span>
        </div>
      </div>

      {/* Main Charts Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <BurndownChart burndownData={burndown || {}} />
        </div>
        <div>
          <StatusBreakdownBars metrics={dashboard?.metrics || {}} />
        </div>
      </div>

      {/* Export & Compliance Center */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Sprint Summary PDF Document</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate an executive-ready PDF report containing sprint capacity, velocity metrics, bug backlogs, and workload breakdowns.
          </p>
        </div>
        <ExportPdfButton projectId={1} className="px-4 py-2 text-xs font-bold" />
      </div>
    </div>
  );
}
