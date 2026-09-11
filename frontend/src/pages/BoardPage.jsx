import React from 'react';
import { useKanban } from '../hooks/useKanban';
import { KanbanColumn } from '../components/kanban/KanbanColumn';

export default function BoardPage() {
  const { columns, loading, moveIssue } = useKanban(1);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen text-gray-500">
        Loading Kanban board...
      </div>
    );
  }

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sprint Kanban Board</h1>
          <p className="text-xs text-gray-500">Real-time issue state transitions & tracking</p>
        </div>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-4 items-start">
        {Object.keys(columns).map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            issues={columns[status]}
            onMoveIssue={moveIssue}
            onSelectIssue={(issue) => console.log('Selected:', issue)}
          />
        ))}
      </div>
    </div>
  );
}