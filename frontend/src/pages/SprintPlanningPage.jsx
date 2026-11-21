import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProject } from '../context/ProjectContext';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import { api } from '../services/api';
import { appCache } from '../services/cache';
import IssueDetailsDrawer from '../components/issues/IssueDetailsDrawer';
import { IconKanban, IconAnalytics, IconClock, IconCheckCircle, IconFlame, IconArrowLeft } from '../components/common/Icons';

export default function SprintPlanningPage() {
  const { user } = useAuth();
  const { activeProjectId, activeProject } = useProject();

  const cachedIssues = activeProjectId ? appCache.get(`issues_${activeProjectId}`) : null;
  const hasCached = Array.isArray(cachedIssues) && cachedIssues.length > 0;

  const [issues, setIssues] = useState(() => (hasCached ? cachedIssues : []));
  const [loading, setLoading] = useState(!hasCached);
  const [selectedIssue, setSelectedIssue] = useState(null);

  const isManager = user?.role === 'PROJECT_MANAGER';

  const loadIssues = useCallback((isBackground = false) => {
    if (!activeProjectId) return;
    const currentCached = appCache.get(`issues_${activeProjectId}`);
    const hasData = Array.isArray(currentCached) && currentCached.length > 0;

    if (!isBackground && !hasData) {
      setLoading(true);
    }

    api(`/issues?project_id=${activeProjectId}`)
      .then((res) => {
        const list = res.data || [];
        setIssues(list);
        appCache.set(`issues_${activeProjectId}`, list);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [activeProjectId]);

  useEffect(() => {
    if (!activeProjectId) return;
    const cached = appCache.get(`issues_${activeProjectId}`);
    if (Array.isArray(cached) && cached.length > 0) {
      setIssues(cached);
      setLoading(false);
      loadIssues(true);
    } else {
      loadIssues(false);
    }
  }, [activeProjectId, loadIssues]);

  useEffect(() => {
    if (!activeProjectId) return;
    const unsubscribe = appCache.subscribe(`issues_${activeProjectId}`, (updated) => {
      if (Array.isArray(updated)) {
        setIssues(updated);
      }
    });
    return unsubscribe;
  }, [activeProjectId]);

  const totalPoints = issues.reduce((acc, i) => acc + (Number(i.story_points) || 1), 0);
  const openIssues = issues.filter((i) => i.status === 'OPEN');
  const inProgressIssues = issues.filter((i) => ['IN_PROGRESS', 'IN_REVIEW'].includes(i.status));
  const resolvedIssues = issues.filter((i) => ['RESOLVED', 'CLOSED'].includes(i.status));
  const completedPoints = resolvedIssues.reduce((acc, i) => acc + (Number(i.story_points) || 1), 0);
  const completionPct = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;

  if (loading && issues.length === 0) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] text-slate-500 font-medium">
        <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center animate-spin mb-3">
          <IconClock className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-slate-700">Loading Sprint Planning Backlog for {activeProject?.name || 'Project'}...</p>
        <span className="text-xs text-slate-400 mt-1">Calculating capacity & story points allocation</span>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6">
      <WorkspaceHeader
        title={`${activeProject?.name || 'Sprint'} · Planning & Capacity`}
        subtitle={`Sprint commitment and capacity planning for ${activeProject?.name || 'Active Project'} (${activeProject?.key || 'PROJ'})`}
        action={
          <div className="flex items-center gap-2">
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 shadow-card transition cursor-pointer"
            >
              <IconAnalytics className="w-3.5 h-3.5 text-slate-500" />
              <span>Sprint Velocity</span>
            </Link>
            <Link
              to="/board"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-card shadow-indigo-600/20 transition cursor-pointer"
            >
              <IconArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Kanban Board</span>
            </Link>
          </div>
        }
      />

      {/* Sprint Info Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
              Sprint 1 (Active)
            </span>
            <span className="text-xs text-slate-400 font-medium">14 Days Iteration</span>
          </div>
          <h2 className="text-lg font-black text-slate-900 mt-1.5">
            Core Architecture & Issue Tracking Milestone
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Deliver authenticated workspace, real-time kanban workflow with WebSocket broadcasts, and executive analytics reporting.
          </p>
        </div>

        <div className="flex items-center gap-6 divide-x divide-slate-100">
          <div className="text-right">
            <div className="text-xs text-slate-400 font-semibold">Total Scope</div>
            <div className="text-xl font-black text-slate-900 font-mono mt-0.5">
              {totalPoints} SP
            </div>
            <div className="text-[10px] text-slate-400">{issues.length} Issues</div>
          </div>

          <div className="pl-6 text-right">
            <div className="text-xs text-slate-400 font-semibold">Completion Rate</div>
            <div className="text-xl font-black text-emerald-600 font-mono mt-0.5">
              {completionPct}%
            </div>
            <div className="text-[10px] text-emerald-600 font-semibold">
              {completedPoints} of {totalPoints} SP
            </div>
          </div>
        </div>
      </div>

      {/* 3 Column Planning Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Planned / Open */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-card flex flex-col">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
              <span>Planned Backlog</span>
              <span className="bg-sky-50 text-sky-700 border border-sky-100 px-2 py-0.2 rounded-full text-[11px] font-bold">
                {openIssues.length}
              </span>
            </h3>
            <span className="text-xs font-mono font-bold text-sky-600">
              {openIssues.reduce((a, b) => a + (Number(b.story_points) || 1), 0)} SP
            </span>
          </div>

          <div className="space-y-2.5 flex-1 overflow-y-auto">
            {openIssues.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                No items in planned backlog
              </div>
            ) : (
              openIssues.map((issue) => (
                <div
                  key={issue.id}
                  onClick={() => setSelectedIssue(issue)}
                  className="p-3 bg-slate-50/70 border border-slate-200/80 rounded-xl hover:border-indigo-300 hover:bg-indigo-50/20 transition-all cursor-pointer shadow-2xs group"
                >
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="font-mono font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">
                      {issue.key || `ISSUE-${issue.id}`}
                    </span>
                    <span className="font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 font-mono text-[10px]">
                      {issue.story_points || 1} SP
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-relaxed">
                    {issue.title}
                  </h4>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[10px] text-slate-500">
                    <span className="font-semibold truncate max-w-[120px]">{issue.assignee?.name || 'Unassigned'}</span>
                    <span className="font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {issue.priority}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* In Progress & Review */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-card flex flex-col">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>In Execution & Review</span>
              <span className="bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.2 rounded-full text-[11px] font-bold">
                {inProgressIssues.length}
              </span>
            </h3>
            <span className="text-xs font-mono font-bold text-amber-600">
              {inProgressIssues.reduce((a, b) => a + (Number(b.story_points) || 1), 0)} SP
            </span>
          </div>

          <div className="space-y-2.5 flex-1 overflow-y-auto">
            {inProgressIssues.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                No items in execution
              </div>
            ) : (
              inProgressIssues.map((issue) => (
                <div
                  key={issue.id}
                  onClick={() => setSelectedIssue(issue)}
                  className="p-3 bg-slate-50/70 border border-slate-200/80 rounded-xl hover:border-amber-300 hover:bg-amber-50/20 transition-all cursor-pointer shadow-2xs group"
                >
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="font-mono font-bold text-slate-500 group-hover:text-amber-600 transition-colors">
                      {issue.key || `ISSUE-${issue.id}`}
                    </span>
                    <span className="font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 font-mono text-[10px]">
                      {issue.story_points || 1} SP
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-relaxed">
                    {issue.title}
                  </h4>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[10px] text-slate-500">
                    <span className="font-semibold truncate max-w-[120px]">{issue.assignee?.name || 'Unassigned'}</span>
                    <span className="font-bold px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 border border-amber-100">
                      {issue.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Resolved / Done */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-card flex flex-col">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Resolved & Verified</span>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.2 rounded-full text-[11px] font-bold">
                {resolvedIssues.length}
              </span>
            </h3>
            <span className="text-xs font-mono font-bold text-emerald-600">
              {resolvedIssues.reduce((a, b) => a + (Number(b.story_points) || 1), 0)} SP
            </span>
          </div>

          <div className="space-y-2.5 flex-1 overflow-y-auto">
            {resolvedIssues.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                No completed items yet
              </div>
            ) : (
              resolvedIssues.map((issue) => (
                <div
                  key={issue.id}
                  onClick={() => setSelectedIssue(issue)}
                  className="p-3 bg-emerald-50/20 border border-emerald-100 rounded-xl hover:border-emerald-300 hover:bg-emerald-50/40 transition-all cursor-pointer shadow-2xs group"
                >
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="font-mono font-bold text-slate-500 group-hover:text-emerald-700 transition-colors">
                      {issue.key || `ISSUE-${issue.id}`}
                    </span>
                    <span className="font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200 font-mono text-[10px]">
                      {issue.story_points || 1} SP
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-700 line-clamp-2 leading-relaxed">
                    {issue.title}
                  </h4>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-emerald-100/60 text-[10px] text-slate-500">
                    <span className="font-semibold truncate max-w-[120px]">{issue.assignee?.name || 'Unassigned'}</span>
                    <span className="font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                      {issue.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {selectedIssue && (
        <IssueDetailsDrawer
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          readOnly={isManager}
          onUpdated={() => loadIssues()}
        />
      )}
    </div>
  );
}
