import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useKanban } from '../hooks/useKanban';
import { KanbanColumn } from '../components/kanban/KanbanColumn';
import { CreateIssueModal } from '../components/kanban/CreateIssueModal';
import IssueDetailsDrawer from '../components/issues/IssueDetailsDrawer';
import WorkspaceHeader from '../components/common/WorkspaceHeader';

export default function BoardPage() {
  const { user } = useAuth();
  const { columns, loading, moveIssue, createIssue, updateIssue } = useKanban(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [filterMyTasks, setFilterMyTasks] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  // ইউজারের রোল নির্ধারণ (Manager, Developer, QA Tester)
  const role = user?.role?.toString() || 'DEVELOPER';
  const isDeveloper = role === 'DEVELOPER';
  const isTester = role === 'QA_TESTER';
  const isManager = role === 'PROJECT_MANAGER' || role === 'ADMIN';

  // বোর্ডে মোট ইস্যুর সংখ্যা হিসাব করা (সহজ সামারি)
  const totalIssuesCount = useMemo(() => {
    return Object.values(columns).reduce((acc, list) => acc + (list?.length || 0), 0);
  }, [columns]);

  // ফিল্টার লজিক: ডেভেলপার, সার্চ এবং প্রায়োরিটি ফিল্টার (সহজ ও দ্রুত)
  const displayColumns = useMemo(() => {
    const filtered = {};
    Object.keys(columns).forEach((status) => {
      filtered[status] = (columns[status] || []).filter((issue) => {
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

        // ৩. প্রায়োরিটি ফিল্টার (ALL, CRITICAL, HIGH, MEDIUM, LOW)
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
    // নিয়ম ১: ডেভেলপার সরাসরি CLOSED করতে পারবে না (এটি কিউএ টেস্টারের কাজ)
    if (isDeveloper && targetStatus === 'CLOSED') {
      alert('⚠️ Workflow Notice: Developers cannot directly close bugs. Please move to RESOLVED so QA Testers can verify and close it.');
      return;
    }

    // নিয়ম ২: সব ঠিক থাকলে কার্ড সরানো হবে
    moveIssue(issueId, targetStatus, targetIndex);
  };

  // সব ফিল্টার রিসেট করার ফাংশন
  const hasActiveFilters = searchQuery.trim() !== '' || priorityFilter !== 'ALL' || filterMyTasks;
  const resetFilters = () => {
    setSearchQuery('');
    setPriorityFilter('ALL');
    setFilterMyTasks(false);
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen text-slate-500 font-medium">
        <div className="flex items-center gap-2">
          <span className="animate-spin text-lg">⏳</span> Loading Kanban board...
        </div>
      </div>
    );
  }

  // রোল অনুযায়ী হেডারের অ্যাকশন বাটন তৈরি
  const renderHeaderAction = () => {
    if (isTester) {
      return (
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition cursor-pointer"
        >
          <span>🐞</span> + Report Bug (QA)
        </button>
      );
    }

    if (isDeveloper) {
      return (
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterMyTasks(!filterMyTasks)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition cursor-pointer ${
              filterMyTasks
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {filterMyTasks ? '✓ Showing My Tasks Only' : '👤 Filter: My Tasks Only'}
          </button>
        </div>
      );
    }

    // Project Manager / Admin
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm transition cursor-pointer"
        >
          <span>+</span> Create Issue
        </button>
        <Link
          to="/onboarding/team"
          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition cursor-pointer"
        >
          👥 Manage Team
        </Link>
      </div>
    );
  };

  return (
    <div className="p-6 md:p-8 bg-slate-50 min-h-screen">
      {/* মেইন হেডার */}
      <WorkspaceHeader
        title="Sprint Kanban Board"
        subtitle="Real-time issue tracking & state transitions"
        action={renderHeaderAction()}
      />

      {/* ১. স্প্রিন্ট লাইভ সামারি বার (খুব পরিষ্কার ও সুন্দর লুক) */}
      <div className="mb-4 flex flex-wrap items-center gap-2.5 bg-white px-4 py-2.5 rounded-2xl border border-slate-200/90 shadow-xs text-xs">
        <span className="font-bold text-slate-700 mr-1 flex items-center gap-1.5">
          <span>📊 Sprint Summary:</span>
          <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded-full font-mono text-[11px]">
            {totalIssuesCount} Total Issues
          </span>
        </span>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-600">
          <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md border border-blue-100">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Open: {columns.OPEN?.length || 0}
          </span>
          <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md border border-amber-100">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> In Progress: {columns.IN_PROGRESS?.length || 0}
          </span>
          <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 px-2 py-0.5 rounded-md border border-purple-100">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" /> In Review: {columns.IN_REVIEW?.length || 0}
          </span>
          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md border border-emerald-100">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Resolved: {columns.RESOLVED?.length || 0}
          </span>
          <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" /> Closed: {columns.CLOSED?.length || 0}
          </span>
        </div>
      </div>

      {/* ২. ফিল্টার এবং সার্চ টুলবার */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-xs">
        {/* সার্চ বক্স */}
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <span className="absolute left-3 top-2 text-slate-400 text-xs">🔍</span>
          <input
            type="text"
            placeholder="Search board cards by title or key..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-8 py-1.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/60"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {/* প্রায়োরিটি ফিল্টার বাটনসমূহ */}
        <div className="flex items-center gap-1 text-xs">
          <span className="text-slate-400 text-[11px] mr-1 hidden sm:inline">Priority:</span>
          {[
            { id: 'ALL', label: 'All' },
            { id: 'CRITICAL', label: '🔴 Critical' },
            { id: 'HIGH', label: '🟠 High' },
            { id: 'MEDIUM', label: '🔵 Medium' },
            { id: 'LOW', label: '⚪ Low' },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setPriorityFilter(p.id)}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition cursor-pointer ${
                priorityFilter === p.id
                  ? 'bg-slate-800 text-white border-slate-800 shadow-xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* রিসেট ফিল্টার বাটন (যদি কোনো ফিল্টার চালু থাকে) */}
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg transition cursor-pointer"
          >
            ✕ Reset Filters
          </button>
        )}
      </div>

      {/* ৩. কানবান কলামসমূহ */}
      <div className="flex gap-5 overflow-x-auto pb-4 items-start">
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
        />
      )}
    </div>
  );
}
