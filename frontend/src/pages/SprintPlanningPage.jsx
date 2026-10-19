import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import { api } from '../services/api';
import IssueDetailsDrawer from '../components/issues/IssueDetailsDrawer';

export default function SprintPlanningPage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);

  const loadIssues = () => {
    setLoading(true);
    api('/issues?project_id=1')
      .then((res) => setIssues(res.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadIssues();
  }, []);

  const totalPoints = issues.reduce((acc, i) => acc + (Number(i.story_points) || 1), 0);
  const openIssues = issues.filter((i) => i.status === 'OPEN');
  const inProgressIssues = issues.filter((i) => i.status === 'IN_PROGRESS');
  const resolvedIssues = issues.filter((i) => ['RESOLVED', 'CLOSED'].includes(i.status));

  return (
    <div className="p-6 md:p-8 bg-slate-50 min-h-screen">
      <WorkspaceHeader
        title="Sprint Planning"
        subtitle="Sprint commitment, backlog capacity planning, and story point allocation"
        action={
          <div className="flex items-center gap-2">
            <Link
              to="/analytics"
              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition"
            >
              📊 Sprint Velocity
            </Link>
            <Link
              to="/board"
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
            >
              📋 Open Kanban
            </Link>
          </div>
        }
      />

      {/* Sprint Info Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
            Sprint 1 (Active)
          </span>
          <h2 className="text-base font-bold text-slate-900 mt-1">Core Architecture & Issue Tracking Milestone</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Deliver authenticated workspace, real-time kanban workflow, and executive analytics reporting.
          </p>
        </div>

        <div className="flex items-center gap-5">
          <div className="text-right">
            <div className="text-xs text-slate-400">Total Commitment</div>
            <div className="text-lg font-black text-slate-900">{totalPoints} Story Points</div>
          </div>
          <div className="text-right border-l border-slate-200 pl-5">
            <div className="text-xs text-slate-400">Sprint Backlog</div>
            <div className="text-lg font-black text-blue-600">{issues.length} Issues</div>
          </div>
        </div>
      </div>

      {/* 3 Column Planning Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Planned / Open */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              Planned Backlog ({openIssues.length})
            </h3>
            <span className="text-xs font-mono font-bold text-blue-600">
              {openIssues.reduce((a, b) => a + (Number(b.story_points) || 1), 0)} SP
            </span>
          </div>

          <div className="space-y-2">
            {openIssues.map((issue) => (
              <div
                key={issue.id}
                onClick={() => setSelectedIssue(issue)}
                className="p-3 bg-slate-50/70 border border-slate-200/80 rounded-xl hover:border-blue-300 hover:bg-blue-50/20 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-mono font-bold text-slate-500">BUG-{100 + issue.id}</span>
                  <span className="font-semibold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {issue.story_points || 1} SP
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-900">{issue.title}</h4>
                <div className="flex items-center justify-between mt-2 text-[10px] text-slate-500">
                  <span>{issue.assignee?.name || 'Unassigned'}</span>
                  <span className="font-semibold text-rose-600">{issue.priority}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* In Progress */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              In Execution ({inProgressIssues.length})
            </h3>
            <span className="text-xs font-mono font-bold text-amber-600">
              {inProgressIssues.reduce((a, b) => a + (Number(b.story_points) || 1), 0)} SP
            </span>
          </div>

          <div className="space-y-2">
            {inProgressIssues.map((issue) => (
              <div
                key={issue.id}
                onClick={() => setSelectedIssue(issue)}
                className="p-3 bg-slate-50/70 border border-slate-200/80 rounded-xl hover:border-amber-300 hover:bg-amber-50/20 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-mono font-bold text-slate-500">BUG-{100 + issue.id}</span>
                  <span className="font-semibold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {issue.story_points || 1} SP
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-900">{issue.title}</h4>
                <div className="flex items-center justify-between mt-2 text-[10px] text-slate-500">
                  <span>{issue.assignee?.name || 'Unassigned'}</span>
                  <span className="font-semibold text-amber-600">{issue.priority}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Resolved / Done */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Completed & Verified ({resolvedIssues.length})
            </h3>
            <span className="text-xs font-mono font-bold text-emerald-600">
              {resolvedIssues.reduce((a, b) => a + (Number(b.story_points) || 1), 0)} SP
            </span>
          </div>

          <div className="space-y-2">
            {resolvedIssues.map((issue) => (
              <div
                key={issue.id}
                onClick={() => setSelectedIssue(issue)}
                className="p-3 bg-slate-50/70 border border-slate-200/80 rounded-xl hover:border-emerald-300 hover:bg-emerald-50/20 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-mono font-bold text-slate-500">BUG-{100 + issue.id}</span>
                  <span className="font-semibold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {issue.story_points || 1} SP
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 line-through text-slate-500">{issue.title}</h4>
                <div className="flex items-center justify-between mt-2 text-[10px] text-slate-500">
                  <span>{issue.assignee?.name || 'Unassigned'}</span>
                  <span className="font-semibold text-emerald-600">{issue.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedIssue && (
        <IssueDetailsDrawer
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onUpdated={() => loadIssues()}
        />
      )}
    </div>
  );
}
