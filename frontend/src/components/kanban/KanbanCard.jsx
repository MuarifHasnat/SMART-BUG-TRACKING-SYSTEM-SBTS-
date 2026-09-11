import React from 'react';

const PRIORITY_STYLES = {
  CRITICAL: 'bg-red-50 text-red-700 border-red-200',
  HIGH: 'bg-amber-50 text-amber-700 border-amber-200',
  MEDIUM: 'bg-blue-50 text-blue-700 border-blue-200',
  LOW: 'bg-slate-50 text-slate-600 border-slate-200',
};

export const KanbanCard = ({ issue, onSelect }) => {
  const handleDragStart = (e) => {
    e.dataTransfer.setData(
      'text/plain',
      JSON.stringify({
        id: issue.id,
        fromStatus: issue.status,
      })
    );
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={() => onSelect && onSelect(issue)}
      className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing transition-all select-none group"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-blue-600 group-hover:underline">
          {issue.key || `ISSUE-${issue.id}`}
        </span>
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
            PRIORITY_STYLES[issue.priority] || PRIORITY_STYLES.LOW
          }`}
        >
          {issue.priority || 'LOW'}
        </span>
      </div>

      <h3 className="text-sm font-semibold text-slate-800 line-clamp-2 mb-3">
        {issue.title}
      </h3>

      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
        <span>{issue.assignee?.name || issue.assignee || 'Unassigned'}</span>
      </div>
    </div>
  );
};