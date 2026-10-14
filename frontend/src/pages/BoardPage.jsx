import React, { useState } from 'react';
import { useKanban } from '../hooks/useKanban';
import { KanbanColumn } from '../components/kanban/KanbanColumn';
import { CreateIssueModal } from '../components/kanban/CreateIssueModal';
import IssueDetailsDrawer from '../components/issues/IssueDetailsDrawer';
import WorkspaceHeader from '../components/common/WorkspaceHeader';

export default function BoardPage() {
  const { columns, loading, moveIssue, createIssue, updateIssue } = useKanban(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen text-gray-500 font-medium">
        Loading Kanban board...
      </div>
    );
  }

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <WorkspaceHeader title="Sprint Kanban Board" subtitle="Real-time issue state transitions & tracking" action={<button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow transition-all"
        >
          <span>+</span> Create Issue
        </button>} />

      <div className="flex gap-6 overflow-x-auto pb-4 items-start">
        {Object.keys(columns).map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            issues={columns[status]}
            onMoveIssue={moveIssue}
            onSelectIssue={setSelectedIssue}
          />
        ))}
      </div>

      <CreateIssueModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={createIssue}
      />
      {selectedIssue && <IssueDetailsDrawer issue={selectedIssue} onClose={() => setSelectedIssue(null)} onUpdated={(updated) => { updateIssue(updated); setSelectedIssue(updated); }} />}
    </div>
  );
}
