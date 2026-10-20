import React from 'react';
import { useKanban } from '../../hooks/useKanban';
import { KanbanColumn } from './KanbanColumn';
import { IconClock } from '../common/Icons';

export const KanbanBoard = ({ projectId = 1, onSelectIssue }) => {
  const { columns, loading, moveIssue } = useKanban(projectId);

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center text-slate-500 font-medium">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center animate-spin mb-2">
          <IconClock className="w-4 h-4" />
        </div>
        <p className="text-xs font-semibold text-slate-600">Loading Kanban...</p>
      </div>
    );
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 items-start">
      {Object.keys(columns).map((status) => (
        <KanbanColumn
          key={status}
          status={status}
          issues={columns[status] || []}
          onMoveIssue={moveIssue}
          onSelectIssue={onSelectIssue}
        />
      ))}
    </div>
  );
};