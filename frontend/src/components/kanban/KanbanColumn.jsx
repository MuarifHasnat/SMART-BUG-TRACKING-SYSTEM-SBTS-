import React, { useState } from 'react';
import { KanbanCard } from './KanbanCard';

export const KanbanColumn = ({ status, issues = [], onMoveIssue, onSelectIssue }) => {
  const [isOver, setIsOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault(); // Drop allow korar jonno mandatory
    e.dataTransfer.dropEffect = 'move';
    if (!isOver) setIsOver(true);
  };

  const handleDragLeave = () => {
    setIsOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsOver(false);

    const rawData = e.dataTransfer.getData('application/json');
    if (!rawData) return;

    try {
      const data = JSON.parse(rawData);
      // Lane-er seshe append korar jonno index holo issues.length
      onMoveIssue(data.id, status, issues.length);
    } catch (err) {
      console.error('Failed to parse drag payload:', err);
    }
  };

  const formatTitle = (text) => text.replace('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col w-72 min-w-[18rem] bg-slate-100 rounded-2xl p-4 border-2 transition-all ${
        isOver ? 'border-blue-500 bg-blue-50/50' : 'border-transparent'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-gray-700">{formatTitle(status)}</h3>
        <span className="text-xs font-semibold px-2 py-0.5 bg-white border border-gray-200 text-gray-600 rounded-full shadow-xs">
          {issues.length}
        </span>
      </div>

      <div className="flex flex-col gap-3 flex-1 min-h-[150px]">
        {issues.map((issue) => (
          <KanbanCard key={issue.id} issue={issue} onSelect={onSelectIssue} />
        ))}
      </div>
    </div>
  );
};