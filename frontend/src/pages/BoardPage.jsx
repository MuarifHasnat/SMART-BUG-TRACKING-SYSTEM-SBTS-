import React, { useState } from 'react';
import { useKanban } from '../hooks/useKanban';
import { KanbanColumn } from '../components/kanban/KanbanColumn';
import { CreateIssueModal } from '../components/kanban/CreateIssueModal';

export default function BoardPage() {
  const { columns, loading, moveIssue, createIssue } = useKanban(1);
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen text-gray-500 font-medium">
        Loading Kanban board...
      </div>
    );
  }

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Sprint Kanban Board</h1>
          <p className="text-xs text-gray-500 mt-1">Real-time issue state transitions & tracking</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow transition-all"
        >
          <span>+</span> Create Issue
        </button>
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

      <CreateIssueModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={createIssue}
      />
    </div>
  );
}