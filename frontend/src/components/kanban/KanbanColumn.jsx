import React, { useState } from 'react';
import { KanbanCard } from './KanbanCard';

// প্রতিটি কলামের কালার থিম ও হেডার স্টাইল
const COLUMN_THEMES = {
  OPEN: {
    accent: 'bg-blue-500',
    headerBadge: 'bg-blue-50 text-blue-700 border-blue-200',
    title: 'Open',
    icon: '🔵',
  },
  IN_PROGRESS: {
    accent: 'bg-amber-500',
    headerBadge: 'bg-amber-50 text-amber-700 border-amber-200',
    title: 'In Progress',
    icon: '🟡',
  },
  IN_REVIEW: {
    accent: 'bg-purple-500',
    headerBadge: 'bg-purple-50 text-purple-700 border-purple-200',
    title: 'In Review',
    icon: '🟣',
  },
  RESOLVED: {
    accent: 'bg-emerald-500',
    headerBadge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    title: 'Resolved',
    icon: '🟢',
  },
  CLOSED: {
    accent: 'bg-slate-400',
    headerBadge: 'bg-slate-100 text-slate-700 border-slate-200',
    title: 'Closed',
    icon: '⚪',
  },
};

export const KanbanColumn = ({
  status,
  issues = [],
  onMoveIssue,
  onSelectIssue,
  onQuickCreate,
}) => {
  const [isOver, setIsOver] = useState(false);

  // ১. ড্র্যাগ করার সময় কলামের ওপর এলে ড্রপ এলাউ করা (HTML5 API)
  const handleDragOver = (e) => {
    e.preventDefault(); // ব্রাউজারের ডিফল্ট ব্লক বন্ধ করা জরুরি
    e.dataTransfer.dropEffect = 'move';
    if (!isOver) setIsOver(true);
  };

  // ২. ড্র্যাগ কলামের বাইরে চলে গেলে হাইলাইট বন্ধ করা
  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsOver(false);
    }
  };

  // ৩. ড্রপ ইভেন্ট হ্যান্ডলার: কার্ড রিলিজ হলে ডাটা নেওয়া এবং স্টেট আপডেট
  const handleDrop = (e) => {
    e.preventDefault();
    setIsOver(false);

    const payload = e.dataTransfer.getData('text/plain');
    if (!payload) return;

    try {
      const { id, fromStatus } = JSON.parse(payload);
      // যদি অন্য কলাম থেকে এসে থাকে তবে স্ট্যাটাস চেঞ্জ কল হবে
      if (fromStatus !== status) {
        onMoveIssue(id, status, issues.length);
      }
    } catch (err) {
      console.error('Failed to parse drag payload:', err);
    }
  };

  const theme = COLUMN_THEMES[status] || {
    accent: 'bg-slate-400',
    headerBadge: 'bg-slate-100 text-slate-600 border-slate-200',
    title: status.replaceAll('_', ' '),
    icon: '📋',
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col w-72 min-w-[18rem] bg-slate-100/70 rounded-2xl p-3 border-2 transition-all duration-150 ${
        isOver
          ? 'border-blue-500 bg-blue-50/50 ring-4 ring-blue-100 scale-[1.01]'
          : 'border-transparent hover:border-slate-200/80'
      }`}
    >
      {/* কলাম হেডার */}
      <div className="flex items-center justify-between mb-3 px-1.5 pt-1">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${theme.accent}`} />
          <h2 className="text-xs font-bold text-slate-800 tracking-tight">
            {theme.title}
          </h2>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${theme.headerBadge}`}
          >
            {issues.length}
          </span>
        </div>

        {/* কুইক এড বাটন */}
        {onQuickCreate && (
          <button
            type="button"
            onClick={() => onQuickCreate(status)}
            title={`Add issue to ${theme.title}`}
            className="text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg p-1 text-xs transition cursor-pointer"
          >
            +
          </button>
        )}
      </div>

      {/* কার্ড লিস্ট স্ক্রল কনটেইনার */}
      <div className="flex flex-col gap-2.5 flex-1 min-h-[220px] max-h-[calc(100vh-250px)] overflow-y-auto pr-0.5">
        {issues.map((issue) => (
          <KanbanCard
            key={issue.id}
            issue={issue}
            onSelect={onSelectIssue}
          />
        ))}

        {/* কলাম ফাঁকা থাকলে সুন্দর ড্রপজোন প্লেসহোল্ডার */}
        {issues.length === 0 && (
          <div className="flex-1 min-h-[140px] flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-200 rounded-xl text-center bg-white/40">
            <span className="text-base text-slate-300 mb-1">📥</span>
            <p className="text-[11px] text-slate-400 font-medium">Drop cards here</p>
          </div>
        )}
      </div>
    </div>
  );
};