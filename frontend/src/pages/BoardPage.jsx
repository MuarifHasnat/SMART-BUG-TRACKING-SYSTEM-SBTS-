import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProject } from '../context/ProjectContext';
import { useKanban } from '../hooks/useKanban';
import { KanbanColumn } from '../components/kanban/KanbanColumn';
import { CreateIssueModal } from '../components/kanban/CreateIssueModal';
import IssueDetailsDrawer from '../components/issues/IssueDetailsDrawer';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import {
  IconPlus,
  IconSearch,
  IconFilter,
  IconClose,
  IconClock,
  IconBug,
  IconUser,
  IconShield,
  IconRefresh,
} from '../components/common/Icons';

export default function BoardPage() {
  const { user } = useAuth();
  const { activeProjectId, activeProject, projects, setActiveProjectId } = useProject();
  const [searchParams] = useSearchParams();

  // Sync project_id from URL query if present
  useEffect(() => {
    const qPid = searchParams.get('project_id');
    if (qPid && projects.some((project) => project.id === Number(qPid)) && Number(qPid) !== activeProjectId) {
      setActiveProjectId(Number(qPid));
    }
  }, [searchParams, projects, activeProjectId, setActiveProjectId]);

  const { columns, loading, refreshing, error, moveIssue, createIssue, updateIssue, deleteIssue, refresh } =
    useKanban(activeProjectId);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [filterMyTasks, setFilterMyTasks] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  // ইউজারের রোল নির্ধারণ
  const role = user?.role?.toString() || 'DEVELOPER';
  const isDeveloper = role === 'DEVELOPER';
  const isTester = role === 'QA_TESTER';
  const isManager = role === 'PROJECT_MANAGER';
  const isAdmin = role === 'ADMIN';

  // বোর্ডে মোট ইস্যুর সংখ্যা হিসাব
  const totalIssuesCount = useMemo(() => {
    return Object.values(columns || {}).reduce((acc, list) => acc + (list?.length || 0), 0);
  }, [columns]);

  // ফিল্টার লজিক
  const displayColumns = useMemo(() => {
    const filtered = {};
    const safeColumns = columns || {};
    Object.keys(safeColumns).forEach((status) => {
      filtered[status] = (safeColumns[status] || []).filter((issue) => {
        if (!issue) return false;

        // ১. ডেভেলপার ফিল্টার (My Tasks Only)
        if (filterMyTasks && user) {
          const isAssigned =
            issue.assignee_id === user.id ||
            issue.assignee?.id === user.id ||
            (issue.assignee?.name && user.name && issue.assignee.name.toLowerCase().includes(user.name.toLowerCase()));
          if (!isAssigned) return false;
        }

        // ২. সার্চ ফিল্টার (Title or Key)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = (issue.title || '').toLowerCase().includes(q);
          const matchKey = (issue.key || `ISSUE-${issue.id}`).toLowerCase().includes(q);
          if (!matchTitle && !matchKey) return false;
        }

        // ৩. প্রায়োরিটি ফিল্টার
        if (priorityFilter !== 'ALL' && issue.priority !== priorityFilter) {
          return false;
        }

        return true;
      });
    });
    return filtered;
  }, [columns, filterMyTasks, user, searchQuery, priorityFilter]);

  // কার্ড মুভ করার সময় রোল-ভিত্তিক নিয়ম চেক (Workflow Rules)
  const handleMoveIssue = (issueId, targetStatus, targetIndex) => {
    // কার্ডের বর্তমান স্ট্যাটাস খুঁজে বের করা
    let currentIssue = null;
    Object.values(columns || {}).forEach((list) => {
      const found = (list || []).find((i) => i.id === issueId);
      if (found) currentIssue = found;
    });
    const fromStatus = currentIssue?.status || 'OPEN';

    if (fromStatus === targetStatus) {
      moveIssue(issueId, targetStatus, targetIndex);
      return;
    }

    // ১. ডেভেলপারদের কর্মপরিধি (Developer Workflow Rules):
    // শুধুমাত্র যে ডেভেলপার এই ইস্যুতে অ্যাসাইন করা সে-ই মুভ করতে পারবে
    if (isDeveloper) {
      const assigneeId = Number(currentIssue?.assignee_id || currentIssue?.assignee?.id);
      if (assigneeId !== Number(user?.id)) {
        alert('⚠️ Permission Denied: You can only move issues assigned to you.');
        return;
      }
      if (targetStatus === 'RESOLVED') {
        alert('⚠️ Role Restriction: Developers cannot resolve issues. Please move to IN REVIEW so QA Testers can verify and mark as Resolved.');
        return;
      }
    }

    // ২. কিউএ টেস্টারদের কর্মপরিধি (QA Tester Workflow Rules):
    // টেস্টার অবশ্যই এই প্রজেক্টে অ্যাসাইন থাকতে হবে এবং IN_REVIEW থেকে RESOLVED করতে পারবে
    if (isTester) {
      const testerAssigned = projects.some((p) => Number(p.id) === Number(activeProjectId));
      if (!testerAssigned) {
        alert('⚠️ Permission Denied: You must be assigned to this project to move issues.');
        return;
      }
      if (fromStatus !== 'IN_REVIEW' || targetStatus !== 'RESOLVED') {
        alert('⚠️ QA workflow: Testers can only move issues from In Review to Resolved.');
        return;
      }
    }

    // প্রজেক্ট ম্যানেজার এবং এডমিন সমস্ত কলামে যেকোনো ইস্যু মুভ ও রিঅর্ডার করতে পারেন
    moveIssue(issueId, targetStatus, targetIndex);
  };

  const canDragIssue = (card) => {
    if (isAdmin || isManager) return true;
    if (isDeveloper) {
      const assigneeId = Number(card.assignee_id || card.assignee?.id);
      return assigneeId === Number(user?.id);
    }
    if (isTester) {
      const testerAssigned = projects.some((p) => Number(p.id) === Number(activeProjectId));
      return testerAssigned && card.status === 'IN_REVIEW';
    }
    return false;
  };

  const hasActiveFilters = searchQuery.trim() !== '' || priorityFilter !== 'ALL' || filterMyTasks;
  const resetFilters = () => {
    setSearchQuery('');
    setPriorityFilter('ALL');
    setFilterMyTasks(false);
  };

  if (!activeProjectId) {
    return (
      <div className="p-8 flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center shadow-card">
          <h2 className="text-base font-bold text-slate-900">No project selected</h2>
          <p className="mt-2 text-sm text-slate-600">Your Kanban board will appear here once an active project is selected.</p>
        </div>
      </div>
    );
  }

  if (loading && totalIssuesCount === 0) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6 animate-pulse">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-2">
            <div className="h-6 w-48 bg-slate-200 rounded-lg" />
            <div className="h-4 w-72 bg-slate-100 rounded-lg" />
          </div>
          <div className="h-9 w-32 bg-slate-200 rounded-xl" />
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 items-start min-h-[500px]">
          {['Open Issues', 'In Progress', 'In Review', 'Resolved', 'Closed'].map((colTitle, idx) => (
            <div key={idx} className="flex-1 min-w-[280px] max-w-[320px] rounded-2xl bg-slate-100/80 p-3 space-y-3 border border-slate-200/80">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                <span className="text-xs font-bold text-slate-400">{colTitle}</span>
                <span className="w-5 h-5 rounded-full bg-slate-200" />
              </div>
              {[1, 2, 3].map((card) => (
                <div key={card} className="p-4 bg-white rounded-xl shadow-2xs border border-slate-200/60 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                    <div className="h-3 w-12 bg-slate-100 rounded-full" />
                  </div>
                  <div className="h-4 w-5/6 bg-slate-200 rounded" />
                  <div className="h-3 w-3/4 bg-slate-100 rounded" />
                  <div className="flex items-center justify-between pt-2">
                    <div className="w-6 h-6 rounded-full bg-slate-200" />
                    <div className="h-3 w-14 bg-slate-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error && totalIssuesCount === 0) {
    return (
      <div className="p-8 flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-rose-50/80 p-6 text-center shadow-card">
          <h2 className="text-base font-bold text-slate-900">Could not load board issues</h2>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => refresh()}
            className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition"
          >
            Retry Loading Board
          </button>
        </div>
      </div>
    );
  }

  // রোল অনুযায়ী হেডারের অ্যাকশন বাটন তৈরি
  const renderHeaderAction = () => {
    // Project Manager: কেবল বোর্ড ম্যানেজ করবে (Create Issue বাটন থাকবে না)
    if (isManager) {
      return null;
    }

    if (isTester) {
      if (!projects.some((project) => Number(project.id) === Number(activeProjectId))) return null;
      return (
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-card transition cursor-pointer"
        >
          <IconBug className="w-4 h-4" />
          <span>Report Bug (QA)</span>
        </button>
      );
    }

    if (isDeveloper) {
      return (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMyTasks(!filterMyTasks)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl border transition cursor-pointer ${
              filterMyTasks
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <IconUser className="w-3.5 h-3.5" />
            <span>{filterMyTasks ? 'Showing My Tasks' : 'My Tasks Only'}</span>
          </button>
        </div>
      );
    }

    // Workspace Admin
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-card shadow-indigo-600/20 transition cursor-pointer"
        >
          <IconPlus className="w-4 h-4" />
          <span>Create Issue</span>
        </button>
      </div>
    );
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-5">
      {/* মেইন হেডার */}
      <WorkspaceHeader
        title={`${activeProject?.name || 'Project'} · Kanban Board`}
        subtitle={`Real-time sprint defect tracking for ${activeProject?.name || 'Active Project'} (${activeProject?.key || 'PROJ'}) with WebSocket live sync`}
        action={renderHeaderAction()}
      />

      {/* রোল-ভিত্তিক স্পেশালাইজড ওয়ার্কফ্লো গাইড ও লাইভ রিফ্রেশ ব্যানার */}
      <div
        className={`p-3.5 rounded-2xl border text-xs font-medium flex flex-wrap items-center justify-between gap-3 shadow-2xs transition-all ${
          isManager
            ? 'bg-amber-50/90 border-amber-200 text-amber-950'
            : isTester
            ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
            : isDeveloper
            ? 'bg-indigo-50/90 border-indigo-200 text-indigo-950'
            : 'bg-violet-50/90 border-violet-200 text-violet-950'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-base select-none shrink-0">
            {isManager ? '👔' : isTester ? '🧪' : isDeveloper ? '👨‍💻' : '⚡'}
          </span>
          <div className="leading-relaxed">
            <strong className="font-black tracking-tight">
              {isManager
                ? 'Project Manager Workspace'
                : isTester
                ? 'QA Tester Workspace'
                : isDeveloper
                ? 'Developer Workspace'
                : 'Workspace Administrator'}
              :
            </strong>{' '}
            <span className="opacity-90">
              {isManager
                ? 'You have full management access to organize defect cards, triage sprints, and update workflow status.'
                : isTester
                ? 'Review issues submitted to In Review, then move verified issues from In Review to Resolved.'
                : isDeveloper
                ? 'Pick tasks from "Open Issues", move to "In Progress" while coding, then submit to "In Review". QA Testers move verified issues from In Review to Resolved.'
                : 'Full administrative rights across all columns, cards, and system settings.'}
            </span>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <button
            type="button"
            onClick={() => refresh()}
            disabled={refreshing}
            title="Instant Refresh Board"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 shadow-2xs transition cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <IconRefresh
              className={`w-3.5 h-3.5 ${
                refreshing ? 'animate-spin text-indigo-600' : 'text-slate-500'
              }`}
            />
            <span>{refreshing ? 'Refreshing…' : 'Refresh Board'}</span>
          </button>
        </div>
      </div>

      {/* ১. স্প্রিন্ট লাইভ সামারি বার */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3 rounded-2xl border border-slate-200/90 shadow-card text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-900">Sprint 1 Status:</span>
          <span className="bg-indigo-50 text-indigo-700 border border-indigo-100 px-2.5 py-0.5 rounded-full font-bold text-xs font-mono">
            {totalIssuesCount} Total
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5 bg-sky-50 text-sky-700 px-2.5 py-1 rounded-lg border border-sky-100">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500" /> Open: {columns?.OPEN?.length || 0}
          </span>
          <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg border border-amber-100">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> In Progress: {columns?.IN_PROGRESS?.length || 0}
          </span>
          <span className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-700 px-2.5 py-1 rounded-lg border border-purple-100">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" /> In Review: {columns?.IN_REVIEW?.length || 0}
          </span>
          <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-100">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Resolved: {columns?.RESOLVED?.length || 0}
          </span>
          <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" /> Closed: {columns?.CLOSED?.length || 0}
          </span>
        </div>
      </div>

      {/* ২. ফিল্টার এবং সার্চ টুলবার */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-card">
        {/* সার্চ বক্স */}
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <IconSearch className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search board cards by title or key..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/60 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              title="Clear search"
            >
              <IconClose className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-slate-400 text-xs font-semibold mr-1 hidden md:inline">
            Priority:
          </span>
          {[
            { id: 'ALL', label: 'All', dot: null },
            { id: 'CRITICAL', label: 'Critical', dot: 'bg-rose-500' },
            { id: 'HIGH', label: 'High', dot: 'bg-amber-500' },
            { id: 'MEDIUM', label: 'Medium', dot: 'bg-indigo-500' },
            { id: 'LOW', label: 'Low', dot: 'bg-slate-400' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPriorityFilter(p.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border transition cursor-pointer ${
                priorityFilter === p.id
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {p.dot && <span className={`w-1.5 h-1.5 rounded-full ${p.dot}`} />}
              <span>{p.label}</span>
            </button>
          ))}
        </div>

        {/* Action Toolbar buttons */}
        <div className="flex items-center gap-2">
          {/* Reset Filter Button */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl transition cursor-pointer"
            >
              <IconClose className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}

          {/* Quick Refresh */}
          <button
            type="button"
            onClick={() => refresh()}
            disabled={refreshing}
            title="Refresh issues on board"
            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-xl border border-slate-200 transition cursor-pointer disabled:opacity-50"
          >
            <IconRefresh className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-indigo-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* ৩. কানবান কলামসমূহ */}
      <div className="flex gap-4 overflow-x-auto pb-4 items-start min-h-[500px]">
        {Object.keys(displayColumns).map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            issues={displayColumns[status]}
            onMoveIssue={handleMoveIssue}
            onSelectIssue={setSelectedIssue}
            onQuickCreate={isTester || isAdmin ? () => setIsModalOpen(true) : null}
            readOnly={false}
            canDragIssue={canDragIssue}
            canDropIssues={isAdmin || isManager || (isTester ? status === 'RESOLVED' : status !== 'RESOLVED')}
          />
        ))}
      </div>

      {/* ৪. নতুন ইস্যু তৈরির মোডাল (শুধুমাত্র টেস্টার এবং এডমিনের জন্য) */}
      {(isTester || isAdmin) && (
        <CreateIssueModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onCreate={async (issueData) => {
            await createIssue(issueData);
            refresh();
          }}
          projectId={activeProjectId}
        />
      )}

      {/* ৫. ইস্যুর বিস্তারিত ড্রয়ার */}
      {selectedIssue && (
        <IssueDetailsDrawer
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          readOnly={false}
          onUpdated={(updated) => {
            updateIssue(updated);
            setSelectedIssue(updated);
            refresh();
          }}
          onDeleted={(deletedId) => {
            deleteIssue(deletedId);
            setSelectedIssue(null);
            refresh();
          }}
        />
      )}
    </div>
  );
}
