import React, { useState } from 'react';
import { KanbanCard } from './KanbanCard';

export const KanbanColumn = ({ status, issues = [], onMoveIssue, onSelectIssue }) => {
  const [isOver, setIsOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isOver) setIsOver(true);
  };

  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsOver(false);
    }
  };

  const handleDrop = (e) => {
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

  const formatTitle = (raw) =>
    raw.replace('_', ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col w-72 min-w-[18rem] bg-slate-100/80 rounded-2xl p-4 border-2 transition-all ${
        isOver ? 'border-blue-500 bg-blue-50/40 ring-2 ring-blue-200' : 'border-transparent'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-bold text-slate-700">{formatTitle(status)}</h2>
        <span className="text-xs bg-white text-slate-600 font-semibold px-2 py-0.5 rounded-full border border-slate-200">
          {issues.length}
        </span>
      </div>

      <div className="flex flex-col gap-3 flex-1 min-h-[200px]">
        {issues.map((issue) => (
          <KanbanCard
            key={issue.id}
            issue={issue}
            onSelect={onSelectIssue}
          />
        ))}
      </div>
    </div>
  );
};