import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useProject } from '../context/ProjectContext';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import MetricCards from '../components/dashboard/MetricCards';
import WorkloadGrid from '../components/dashboard/WorkloadGrid';
import ExportPdfButton from '../components/analytics/ExportPdfButton';
import ExportCsvButton from '../components/analytics/ExportCsvButton';
import SeverityBreakdownChart from '../components/analytics/SeverityBreakdownChart';
import IssueDetailsDrawer from '../components/issues/IssueDetailsDrawer';
import UserAvatar from '../components/common/UserAvatar';
import { fetchDashboard } from '../services/analyticsService';
import { appCache } from '../services/cache';
import { useAuth } from '../context/AuthContext';
import {
  IconKanban,
  IconIssues,
  IconClock,
  IconArrowUp,
  IconChevronRight,
  IconBug,
  IconSparkles,
  IconArrowLeft,
  IconPlus,
} from '../components/common/Icons';

const PRIORITY_BADGE = {
  CRITICAL: 'bg-rose-50 text-rose-700 border-rose-200',
  HIGH: 'bg-amber-50 text-amber-700 border-amber-200',
  MEDIUM: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  LOW: 'bg-slate-50 text-slate-700 border-slate-200',
};

const STATUS_PILL = {
  OPEN: 'bg-sky-50 text-sky-700 border-sky-200',
  IN_PROGRESS: 'bg-amber-50 text-amber-700 border-amber-200',
  IN_REVIEW: 'bg-purple-50 text-purple-700 border-purple-200',
  RESOLVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CLOSED: 'bg-slate-100 text-slate-700 border-slate-200',
};

const getPersistedDashboard = (projectId) => {
  if (!projectId) return null;
  const memoryData = appCache.get(`dashboard_${projectId}`);
  if (memoryData) return memoryData;
  try {
    const raw = localStorage.getItem(`sbts_dashboard_${projectId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed) {
        appCache.set(`dashboard_${projectId}`, parsed);
        return parsed;
      }
    }
  } catch {}
  return null;
};

const setPersistedDashboard = (projectId, payload) => {
  if (!projectId || !payload) return;
  appCache.set(`dashboard_${projectId}`, payload);
  try {
    localStorage.setItem(`sbts_dashboard_${projectId}`, JSON.stringify(payload));
  } catch {}
};

export default function DashboardPage() {
  const { activeProjectId, activeProject } = useProject();
  const { user } = useAuth();
  const role = typeof user?.role === 'string' ? user.role : user?.role?.value;
  const canViewTeamAccounts = ['ADMIN', 'PROJECT_MANAGER'].includes(role);

  const cachedData = getPersistedDashboard(activeProjectId);
  const [data, setData] = useState(() => cachedData || null);
  const [loading, setLoading] = useState(Boolean(activeProjectId && !cachedData));
  const [error, setError] = useState(null);
  const [selectedIssue, setSelectedIssue] = useState(null);

  const loadData = useCallback(async (isBackground = false) => {
    if (!activeProjectId) {
      setLoading(false);
      return;
    }
    const currentCached = getPersistedDashboard(activeProjectId);
    if (!isBackground && !currentCached) {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await fetchDashboard(activeProjectId);
      setData(res);
      setPersistedDashboard(activeProjectId, res);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      if (!isBackground) {
        setError(err.message || 'Failed to fetch dashboard data');
      }
    } finally {
      setLoading(false);
    }
  }, [activeProjectId]);

  useEffect(() => {
    if (!activeProjectId) {
      setLoading(false);
      return;
    }
    const cached = getPersistedDashboard(activeProjectId);
    if (cached) {
      setData(cached);
      setLoading(false);
      loadData(true);
    } else {
      loadData(false);
    }
  }, [activeProjectId, loadData]);

  if (!activeProjectId) {
    return (
      <div className="p-8 flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center shadow-card">
          <h2 className="text-base font-bold text-slate-900">No project selected</h2>
          <p className="mt-2 text-sm text-slate-600">Please select an active project to view the executive dashboard metrics.</p>
        </div>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        <WorkspaceHeader
          title={`${activeProject?.name || 'Executive'} · Dashboard`}
          subtitle="Loading real-time executive dashboard metrics..."
        />
        {/* Metric Cards Skeleton */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-white border border-slate-200/80 p-4 shadow-card flex flex-col justify-between">
              <div className="h-3 w-16 bg-slate-100 rounded" />
              <div className="h-6 w-10 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
        {/* Charts & Breakdown Skeleton */}
        <div className="h-44 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card flex flex-col justify-between">
          <div className="h-4 w-40 bg-slate-100 rounded" />
          <div className="h-16 w-full bg-slate-50 rounded-xl" />
        </div>
        {/* Recent & Stream Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card flex flex-col justify-between">
            <div className="h-4 w-28 bg-slate-100 rounded" />
            <div className="space-y-3">
              <div className="h-10 w-full bg-slate-50 rounded-xl" />
              <div className="h-10 w-full bg-slate-50 rounded-xl" />
              <div className="h-10 w-full bg-slate-50 rounded-xl" />
            </div>
          </div>
          <div className="h-64 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card flex flex-col justify-between">
            <div className="h-4 w-28 bg-slate-100 rounded" />
            <div className="space-y-3">
              <div className="h-10 w-full bg-slate-50 rounded-xl" />
              <div className="h-10 w-full bg-slate-50 rounded-xl" />
              <div className="h-10 w-full bg-slate-50 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-8 flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-rose-50/80 p-6 text-center shadow-card">
          <h2 className="text-base font-bold text-slate-900">Could not load dashboard</h2>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => loadData(false)}
            className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition"
          >
            Retry Loading Dashboard
          </button>
        </div>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const recentIssues = data?.recent_issues || [];
  const activityStream = data?.activity_stream || [];
  const workload = data?.workload || [];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Workspace Header */}
      <WorkspaceHeader
        title={`${activeProject?.name || 'Executive'} · Dashboard`}
        subtitle={`Sprint metrics, workload distribution & real-time activity stream for ${activeProject?.name || 'Active Project'} (${activeProject?.key || 'PROJ'})`}
        action={
          <div className="flex items-center gap-2 flex-wrap">
            <ExportCsvButton projectId={activeProjectId} />
            <ExportPdfButton projectId={activeProjectId} />
          </div>
        }
      />

      {/* 1. Top Metric Cards */}
      <MetricCards metrics={metrics} />

      {/* 1b. Defect Severity & Quality Distribution */}
      <SeverityBreakdownChart breakdown={data?.severity_breakdown} total={metrics?.total} />

      {/* 2. Mid Section: Recent Issues & Live Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Recent Issues */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Recent Issues</h3>
                <p className="text-[11px] text-slate-400">Updated within active sprint</p>
              </div>
              <Link
                to="/issues"
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition"
              >
                <span>View all</span>
                <IconChevronRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-2">
              {recentIssues.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400">
                  <IconBug className="w-8 h-8 mx-auto text-slate-300 mb-2 stroke-1" />
                  No issues found in active sprint.
                </div>
              ) : (
                recentIssues.map((issue) => {
                  const statusClass = STATUS_PILL[issue.status] || 'bg-slate-100 text-slate-700';
                  const priorityClass = PRIORITY_BADGE[issue.priority] || 'bg-slate-100 text-slate-700';

                  return (
                    <div
                      key={issue.id}
                      onClick={() => setSelectedIssue(issue)}
                      className="group flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/30 transition cursor-pointer"
                    >
                      <div className="min-w-0 pr-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-mono font-bold text-slate-400 group-hover:text-indigo-600">
                            {issue.key}
                          </span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${priorityClass}`}>
                            {issue.priority}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-800 truncate group-hover:text-indigo-900">
                          {issue.title}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusClass}`}>
                          {issue.status?.replace('_', ' ')}
                        </span>
                        {issue.assignee ? (
                          <UserAvatar
                            user={issue.assignee}
                            name={issue.assignee.name}
                            className="w-6 h-6 rounded-full text-[10px]"
                            showTooltip
                          />
                        ) : (
                          <div className="w-6 h-6 rounded-full border border-dashed border-slate-300 flex items-center justify-center text-[9px] text-slate-400">
                            —
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right: Live Activity Stream */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Live Activity Stream</h3>
              <p className="text-[11px] text-slate-400">Real-time team audit log</p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live sync</span>
            </div>
          </div>

          <div className="space-y-3">
            {activityStream.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400">
                <IconClock className="w-8 h-8 mx-auto text-slate-300 mb-2 stroke-1" />
                No recent activity logs recorded yet.
              </div>
            ) : (
              activityStream.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 text-xs p-2.5 rounded-xl hover:bg-slate-50 transition border border-transparent hover:border-slate-100"
                >
                  <UserAvatar
                    avatarUrl={item.avatar_url}
                    name={item.user_name}
                    className="w-8 h-8 rounded-xl font-bold text-[10px] text-white shrink-0 shadow-2xs mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-slate-700 leading-relaxed">
                      <strong className="text-slate-900 font-bold">{item.user_name}</strong>{' '}
                      {item.details || item.action}
                    </p>
                    <span className="text-[10px] text-slate-400 font-medium mt-0.5 block">
                      {item.time_ago}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 3. Bottom Section: Team Workload */}
      {canViewTeamAccounts && <div className="pt-2">
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Sprint Workload Distribution</h3>
            <p className="text-xs text-slate-400">Real-time developer allocation & active bug capacity</p>
          </div>
          <Link
            to="/team"
            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition"
          >
            <span>Manage team</span>
            <IconChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <WorkloadGrid workload={workload} />
      </div>}

      {/* Drawer modal if issue clicked */}
      {selectedIssue && (
        <IssueDetailsDrawer
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onUpdated={() => loadData()}
        />
      )}
    </div>
  );
}
