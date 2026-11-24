import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProject } from '../context/ProjectContext';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import { api } from '../services/api';
import { appCache } from '../services/cache';
import IssueDetailsDrawer from '../components/issues/IssueDetailsDrawer';
import { IconKanban, IconClock, IconCheckCircle, IconFlame } from '../components/common/Icons';

const getPersistedIssues = (projectId) => {
  if (!projectId) return null;
  const memoryData = appCache.get(`issues_${projectId}`);
  if (Array.isArray(memoryData) && memoryData.length > 0) return memoryData;
  try {
    const raw = localStorage.getItem(`sbts_issues_${projectId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        appCache.set(`issues_${projectId}`, parsed);
        return parsed;
      }
    }
  } catch {}
  return null;
};

const setPersistedIssues = (projectId, list) => {
  if (!projectId || !Array.isArray(list)) return;
  appCache.set(`issues_${projectId}`, list);
  try {
    localStorage.setItem(`sbts_issues_${projectId}`, JSON.stringify(list));
  } catch {}
};

export default function SprintPlanningPage() {
  const { user } = useAuth();
  const { activeProjectId, activeProject } = useProject();

  const cachedIssues = getPersistedIssues(activeProjectId);
  const hasCached = Array.isArray(cachedIssues) && cachedIssues.length > 0;

  const [issues, setIssues] = useState(() => (hasCached ? cachedIssues : []));
  const [loading, setLoading] = useState(Boolean(activeProjectId && !hasCached));
  const [loadError, setLoadError] = useState(null);
  const [selectedIssue, setSelectedIssue] = useState(null);

  const role = typeof user?.role === 'string' ? user.role : (user?.role?.value || 'DEVELOPER');
  const isDeveloper = role === 'DEVELOPER';
  const isTester = role === 'QA_TESTER';
  const isAssignedDevOrTester = isDeveloper || isTester;
  const isReadOnly = !isAssignedDevOrTester;

  const loadIssues = useCallback((isBackground = false) => {
    if (!activeProjectId) {
      setLoading(false);
      return;
    }
    const currentCached = getPersistedIssues(activeProjectId);
    const hasData = Array.isArray(currentCached) && currentCached.length > 0;

    if (!isBackground && !hasData) {
      setLoading(true);
    }
    setLoadError(null);

    api(`/issues?project_id=${activeProjectId}`)
      .then((res) => {
        const list = res.data || [];
        setIssues(list);
        setPersistedIssues(activeProjectId, list);
      })
      .catch((err) => {
        console.error(err);
        if (!isBackground) setLoadError(err.message || 'Failed to load sprint backlog issues');
      })
      .finally(() => setLoading(false));
  }, [activeProjectId]);

  useEffect(() => {
    if (!activeProjectId) {
      setLoading(false);
      setIssues([]);
      return;
    }
    const cached = getPersistedIssues(activeProjectId);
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

  // Committed Scope: uses the finalized developer revision or QA initial estimate
  const getCommittedPoints = (i) => Number(i.dev_story_points ?? (i.initial_story_points ?? (i.story_points || 1)));

  const totalPoints = issues.reduce((acc, i) => acc + getCommittedPoints(i), 0);
  const openIssues = issues.filter((i) => i.status === 'OPEN');
  const inProgressIssues = issues.filter((i) => ['IN_PROGRESS', 'IN_REVIEW'].includes(i.status));
  const resolvedIssues = issues.filter((i) => ['RESOLVED', 'CLOSED'].includes(i.status));
  const completedPoints = resolvedIssues.reduce((acc, i) => acc + getCommittedPoints(i), 0);
  const completionPct = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;

  if (!activeProjectId) {
    return (
      <div className="p-8 flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center shadow-card">
          <h2 className="text-base font-bold text-slate-900">No project selected</h2>
          <p className="mt-2 text-sm text-slate-600">Please choose an active project to view the sprint planning backlog.</p>
        </div>
      </div>
    );
  }

  if (loading && issues.length === 0) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6 animate-pulse">
        {/* Header skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-2">
            <div className="h-6 w-52 bg-slate-200 rounded-lg" />
            <div className="h-4 w-72 bg-slate-100 rounded-lg" />
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-28 bg-slate-200 rounded-xl" />
            <div className="h-9 w-36 bg-slate-200 rounded-xl" />
          </div>
        </div>

        {/* Milestone banner skeleton */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card space-y-3">
          <div className="h-4 w-32 bg-slate-200 rounded-full" />
          <div className="h-6 w-96 bg-slate-200 rounded-lg" />
          <div className="h-4 w-2/3 bg-slate-100 rounded-lg" />
        </div>

        {/* 3 Columns backlog skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {['Planned Backlog', 'Active Development', 'Completed & Verified'].map((title, idx) => (
            <div key={idx} className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-card space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-400">{title}</span>
                <span className="h-4 w-12 bg-slate-100 rounded-full" />
              </div>
              {[1, 2, 3].map((card) => (
                <div key={card} className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2">
                  <div className="flex justify-between">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                    <div className="h-3 w-10 bg-slate-100 rounded" />
                  </div>
                  <div className="h-4 w-5/6 bg-slate-200 rounded" />
                  <div className="h-3 w-1/2 bg-slate-100 rounded" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (loadError && issues.length === 0) {
    return (
      <div className="p-8 flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-rose-50/80 p-6 text-center shadow-card">
          <h2 className="text-base font-bold text-slate-900">Failed to load sprint backlog</h2>
          <p className="mt-2 text-sm text-slate-600">{loadError}</p>
          <button
            type="button"
            onClick={() => loadIssues(false)}
            className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition"
          >
            Retry Loading Backlog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6">
      <WorkspaceHeader
        title={`${activeProject?.name || 'Sprint'} · Planning & Capacity`}
        subtitle={`Sprint commitment and capacity planning for ${activeProject?.name || 'Active Project'} (${activeProject?.key || 'PROJ'})`}
      />

      {/* Read-Only Notice for non-assigned Dev/Tester (e.g. Project Manager) */}
      {isReadOnly && (
        <div className="bg-amber-50 px-4 py-3 rounded-2xl border border-amber-200 text-amber-800 text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span>View-Only Mode: Only assigned Developers and QA Testers can modify sprint planning, story points, and task statuses.</span>
          </div>
        </div>
      )}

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
              {resolvedIssues.reduce((a, b) => a + getCommittedPoints(b), 0)} SP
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
                      {getCommittedPoints(issue)} SP (Done)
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
          readOnly={isReadOnly}
          onUpdated={() => loadIssues()}
        />
      )}
    </div>
  );
}
