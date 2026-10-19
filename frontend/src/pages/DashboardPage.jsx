import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import MetricCards from '../components/dashboard/MetricCards';
import WorkloadGrid from '../components/dashboard/WorkloadGrid';
import ExportPdfButton from '../components/analytics/ExportPdfButton';
import IssueDetailsDrawer from '../components/issues/IssueDetailsDrawer';
import { fetchDashboard } from '../services/analyticsService';

const PRIORITY_BADGE = {
  CRITICAL: 'bg-rose-100 text-rose-700 border-rose-200',
  HIGH: 'bg-orange-100 text-orange-700 border-orange-200',
  MEDIUM: 'bg-blue-100 text-blue-700 border-blue-200',
  LOW: 'bg-slate-100 text-slate-700 border-slate-200',
};

const STATUS_PILL = {
  OPEN: 'bg-blue-50 text-blue-700 border-blue-100',
  IN_PROGRESS: 'bg-amber-50 text-amber-700 border-amber-100',
  IN_REVIEW: 'bg-purple-50 text-purple-700 border-purple-100',
  RESOLVED: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  CLOSED: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetchDashboard(1);
      setData(res);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen text-slate-500 font-medium">
        <div className="flex items-center gap-2">
          <span className="animate-spin text-lg">⏳</span> Loading Executive Dashboard...
        </div>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const recentIssues = data?.recent_issues || [];
  const activityStream = data?.activity_stream || [];
  const workload = data?.workload || [];

  return (
    <div className="p-6 md:p-8 bg-slate-50 min-h-screen">
      {/* Workspace Header */}
      <WorkspaceHeader
        title="Executive Dashboard"
        subtitle="Sprint metrics, workload distribution & live activity stream"
        action={
          <div className="flex items-center gap-2">
            <ExportPdfButton projectId={1} />
            <Link
              to="/board"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition cursor-pointer"
            >
              <span>📋</span>
              <span>Kanban Board</span>
            </Link>
          </div>
        }
      />

      {/* 1. Top Metric Cards */}
      <MetricCards metrics={metrics} />

      {/* 2. Mid Section: Recent Issues & Live Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        {/* Left: Recent Issues */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Issues</h3>
              <p className="text-[11px] text-slate-400">Updated within active sprint</p>
            </div>
            <Link
              to="/issues"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View all &rarr;
            </Link>
          </div>

          <div className="space-y-2.5">
            {recentIssues.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">No issues found.</div>
            ) : (
              recentIssues.map((issue) => {
                const priorityClass = PRIORITY_BADGE[issue.priority] || PRIORITY_BADGE.MEDIUM;
                const statusClass = STATUS_PILL[issue.status] || STATUS_PILL.OPEN;

                return (
                  <div
                    key={issue.id}
                    onClick={() => setSelectedIssue(issue)}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/70 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-[11px] font-mono font-bold text-slate-500 shrink-0">
                        {issue.key}
                      </span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${priorityClass}`}>
                        {issue.priority}
                      </span>
                      <span className="text-xs font-semibold text-slate-800 truncate hover:text-blue-600">
                        {issue.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${statusClass}`}>
                        {issue.status.replace('_', ' ')}
                      </span>
                      {issue.assignee && (
                        <div
                          title={issue.assignee.name}
                          className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-700"
                        >
                          {issue.assignee.initials}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Live Activity Stream */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Live Activity</h3>
              <p className="text-[11px] text-slate-400">Real-time team audit trail</p>
            </div>
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </span>
          </div>

          <div className="space-y-3">
            {activityStream.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">No recent activity logs.</div>
            ) : (
              activityStream.map((item) => (
                <div key={item.id} className="flex items-start gap-3 text-xs">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-[10px] text-slate-700 shrink-0 mt-0.5">
                    {item.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-slate-700 leading-snug">
                      <strong className="text-slate-900">{item.user_name}</strong>{' '}
                      {item.details || item.action}
                    </p>
                    <span className="text-[10px] text-slate-400 font-medium">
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
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3.5">
          <h3 className="text-sm font-bold text-slate-900">Team Workload Distribution</h3>
          <Link to="/team" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
            Manage team &rarr;
          </Link>
        </div>
        <WorkloadGrid workload={workload} />
      </div>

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
