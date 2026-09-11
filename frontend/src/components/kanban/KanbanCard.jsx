import React from 'react';

export const KanbanCard = ({ issue, onSelect }) => {
  const handleDragStart = (e) => {
    e.dataTransfer.setData('application/json', JSON.stringify({
      id: issue.id,
      sourceStatus: issue.status,
    }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'CRITICAL': return 'bg-red-100 text-red-700 border-red-200';
      case 'HIGH': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'MEDIUM': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={() => onSelect && onSelect(issue)}
      className="p-4 bg-white border border-gray-200 rounded-xl shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md hover:border-blue-400 transition select-none"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-bold text-blue-600">ISSUE-{issue.id}</span>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getPriorityStyle(issue.priority)}`}>
          {issue.priority}
        </span>
      </div>
      <h4 className="text-sm font-medium text-gray-800 leading-snug">{issue.title}</h4>
      <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
        <span>{issue.assignee?.name || 'Unassigned'}</span>
      </div>
    </div>
  );
};