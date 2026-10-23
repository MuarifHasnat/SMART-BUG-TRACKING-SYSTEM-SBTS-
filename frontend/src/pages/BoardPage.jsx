import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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
  IconTeam,
} from '../components/common/Icons';

export default function BoardPage() {
  const { user } = useAuth();
  const { columns, loading, moveIssue, createIssue, updateIssue, deleteIssue } = useKanban(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [filterMyTasks, setFilterMyTasks] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  // ইউজারের রোল নির্ধারণ
  const role = user?.role?.toString() || 'DEVELOPER';
  const isDeveloper = role === 'DEVELOPER';
  const isTester = role === 'QA_TESTER';
  const isManager = role === 'PROJECT_MANAGER' || role === 'ADMIN';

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
    if (isDeveloper && targetStatus === 'CLOSED') {
      alert('⚠️ Workflow Notice: Developers cannot directly close bugs. Please move to RESOLVED so QA Testers can verify and close it.');
      return;
    }
    moveIssue(issueId, targetStatus, targetIndex);
  };

  const hasActiveFilters = searchQuery.trim() !== '' || priorityFilter !== 'ALL' || filterMyTasks;
  const resetFilters = () => {
    setSearchQuery('');
    setPriorityFilter('ALL');
    setFilterMyTasks(false);
  };

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] text-slate-500 font-medium">
        <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center animate-spin mb-3">
          <IconClock className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-slate-700">Loading Kanban Board...</p>
        <span className="text-xs text-slate-400 mt-1">Connecting WebSocket sync & sprint lanes</span>
      </div>
    );
  }

  // রোল অনুযায়ী হেডারের অ্যাকশন বাটন তৈরি
  const renderHeaderAction = () => {
    if (isTester) {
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

    // Project Manager / Admin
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
        <Link
          to="/team"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition cursor-pointer"
        >
          <IconTeam className="w-3.5 h-3.5 text-slate-500" />
          <span>Manage Team</span>
        </Link>
      </div>
    );
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-5">
      {/* মেইন হেডার */}
      <WorkspaceHeader
        title="Sprint Kanban Board"
        subtitle="Real-time multi-lane issue tracking & state transitions with WebSocket sync"
        action={renderHeaderAction()}
      />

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

        {/* Reset Filter Button */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl transition cursor-pointer"
          >
            <IconClose className="w-3 h-3" />
            <span>Reset Filters</span>
          </button>
        )}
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
            onQuickCreate={() => setIsModalOpen(true)}
          />
        ))}
      </div>

      {/* ৪. নতুন ইস্যু তৈরির মোডাল */}
      <CreateIssueModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={createIssue}
      />

      {/* ৫. ইস্যুর বিস্তারিত ড্রয়ার */}
      {selectedIssue && (
        <IssueDetailsDrawer
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onUpdated={(updated) => {
            updateIssue(updated);
            setSelectedIssue(updated);
          }}
          onDeleted={(deletedId) => {
            deleteIssue(deletedId);
            setSelectedIssue(null);
          }}
        />
      )}
    </div>
  );
}
