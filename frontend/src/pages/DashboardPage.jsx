import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useProject } from '../context/ProjectContext';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import MetricCards from '../components/dashboard/MetricCards';
import WorkloadGrid from '../components/dashboard/WorkloadGrid';
import ExportPdfButton from '../components/analytics/ExportPdfButton';
import ExportCsvButton from '../components/analytics/ExportCsvButton';
import SeverityBreakdownChart from '../components/analytics/SeverityBreakdownChart';
import SystemDiagnosticsModal from '../components/devops/SystemDiagnosticsModal';
import IssueDetailsDrawer from '../components/issues/IssueDetailsDrawer';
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

export default function DashboardPage() {
  const { activeProjectId, activeProject, projects } = useProject();
  const { user } = useAuth();
  const role = typeof user?.role === 'string' ? user.role : user?.role?.value;
  const canViewTeamAccounts = ['ADMIN', 'PROJECT_MANAGER'].includes(role);

  const cachedData = activeProjectId ? appCache.get(`dashboard_${activeProjectId}`) : null;
  const [data, setData] = useState(() => cachedData || null);
  const [loading, setLoading] = useState(!cachedData);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showDiagnosticsModal, setShowDiagnosticsModal] = useState(false);

  const loadData = useCallback(async (isBackground = false) => {
    if (!activeProjectId) return;
    const currentCached = appCache.get(`dashboard_${activeProjectId}`);
    if (!isBackground && !currentCached) {
      setLoading(true);
    }
    try {
      const res = await fetchDashboard(activeProjectId);
      setData(res);
      appCache.set(`dashboard_${activeProjectId}`, res);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, [activeProjectId]);

  useEffect(() => {
    if (!activeProjectId) return;
    const cached = appCache.get(`dashboard_${activeProjectId}`);
    if (cached) {
      setData(cached);
      setLoading(false);
      loadData(true);
    } else {
      setData(null);
      loadData(false);
    }
  }, [activeProjectId, loadData]);

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] text-slate-500 font-medium">
        <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center animate-spin mb-3">
          <IconClock className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-slate-700">Loading Executive Dashboard...</p>
        <span className="text-xs text-slate-400 mt-1">Fetching real-time sprint data & metrics</span>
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
            {['DEVELOPER', 'QA_TESTER'].includes(role)
              && projects.some((project) => Number(project.id) === Number(activeProjectId))
              && activeProject?.repository_url && (
              <a
                href={activeProject.repository_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
              >
                GitHub Repository ↗
              </a>
            )}
            <button
              type="button"
              onClick={() => setShowDiagnosticsModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border border-indigo-200/80 bg-indigo-50/60 hover:bg-indigo-100/70 text-indigo-700 transition cursor-pointer shadow-2xs"
              title="Inspect live Supabase PostgreSQL and server diagnostics"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>DevOps Diagnostics</span>
            </button>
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
                          <div
                            className="w-6 h-6 rounded-full bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center text-[10px] font-bold"
                            title={issue.assignee.name}
                          >
                            {issue.assignee.initials || 'U'}
                          </div>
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
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center font-bold text-[10px] text-white shrink-0 shadow-2xs mt-0.5">
                    {item.initials || 'U'}
                  </div>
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

      {/* DevOps System Diagnostics Modal */}
      <SystemDiagnosticsModal
        isOpen={showDiagnosticsModal}
        onClose={() => setShowDiagnosticsModal(false)}
      />
    </div>
  );
}
