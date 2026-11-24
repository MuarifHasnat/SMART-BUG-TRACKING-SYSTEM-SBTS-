import React, { useState } from 'react';
import { KanbanCard } from './KanbanCard';
import { IconPlus } from '../common/Icons';

const COLUMN_THEMES = {
  OPEN: {
    accent: 'bg-sky-500',
    headerBadge: 'bg-sky-50 text-sky-700 border-sky-200',
    dot: 'bg-sky-500',
    title: 'Open Issues',
  },
  IN_PROGRESS: {
    accent: 'bg-amber-500',
    headerBadge: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
    title: 'In Progress',
  },
  IN_REVIEW: {
    accent: 'bg-purple-500',
    headerBadge: 'bg-purple-50 text-purple-700 border-purple-200',
    dot: 'bg-purple-500',
    title: 'In Review',
  },
  RESOLVED: {
    accent: 'bg-emerald-500',
    headerBadge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    title: 'Resolved',
  },
  CLOSED: {
    accent: 'bg-slate-400',
    headerBadge: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
    title: 'Closed',
  },
};

export const KanbanColumn = ({
  status,
  issues = [],
  onMoveIssue,
  onSelectIssue,
  onQuickCreate,
  readOnly = false,
  canDragIssue,
  canDragIssues = true,
  canDropIssues = true,
}) => {
  const [isOver, setIsOver] = useState(false);

  // Drag over handler
  const handleDragOver = (e) => {
    if (readOnly || !canDropIssues) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isOver) setIsOver(true);
  };

  // Drag leave handler
  const handleDragLeave = (e) => {
    if (readOnly || !canDropIssues) return;
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsOver(false);
    }
  };

  // Drop event handler
  const handleDrop = (e) => {
    if (readOnly || !canDropIssues) return;
    e.preventDefault();
    setIsOver(false);

    const payload = e.dataTransfer.getData('text/plain');
    if (!payload) return;

    try {
      const { id, fromStatus } = JSON.parse(payload);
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
    dot: 'bg-slate-400',
    title: typeof status === 'string' ? status.replaceAll('_', ' ') : 'Column',
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col w-72 min-w-[18rem] max-w-[18rem] bg-slate-100/70 rounded-2xl p-3 border-2 transition-all duration-200 ${
        isOver
          ? 'border-indigo-500 bg-indigo-50/40 ring-4 ring-indigo-500/10 scale-[1.01]'
          : 'border-transparent hover:border-slate-200/80'
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between mb-3 px-1 pt-1">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${theme.dot}`} />
          <h3 className="text-xs font-bold text-slate-800 tracking-tight">
            {theme.title}
          </h3>
          <span
            className={`text-[11px] font-bold px-2 py-0.2 rounded-full border ${theme.headerBadge}`}
          >
            {issues.length}
          </span>
        </div>

        {!readOnly && onQuickCreate && (
          <button
            type="button"
            onClick={() => onQuickCreate(status)}
            className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition cursor-pointer"
            title={`Add issue to ${theme.title}`}
          >
            <IconPlus className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Cards List */}
      <div className="flex-1 flex flex-col gap-2.5 overflow-y-auto pr-0.5 min-h-[140px]">
        {issues.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-200/80 rounded-xl text-center text-slate-400 text-xs">
            <span className="text-[11px] font-medium">No items in {theme.title}</span>
            <span className="text-[10px] text-slate-300 mt-0.5">
              {readOnly ? 'View-only column' : 'Drag cards here'}
            </span>
          </div>
        ) : (
          issues.map((issue) => (
            <KanbanCard
              key={issue.id}
              issue={issue}
              onSelect={onSelectIssue}
              readOnly={readOnly}
              canDrag={typeof canDragIssue === 'function' ? canDragIssue(issue) : canDragIssues}
            />
          ))
        )}
      </div>
    </div>
  );
};
