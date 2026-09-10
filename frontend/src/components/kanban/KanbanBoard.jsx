import React from 'react';
import { useKanban } from '../../hooks/useKanban';

const COLUMNS_CONFIG = [
  { id: 'OPEN', label: 'Open' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'IN_REVIEW', label: 'In Review' },
  { id: 'RESOLVED', label: 'Resolved' },
  { id: 'CLOSED', label: 'Closed' },
];

export const KanbanBoard = ({ projectId = 1 }) => {
  const { columns, loading, moveIssue } = useKanban(projectId);

  const handleDragStart = (e, issueId) => {
    e.dataTransfer.setData('text/plain', issueId.toString());
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    const issueId = Number(e.dataTransfer.getData('text/plain'));
    const targetIndex = columns[targetStatus] ? columns[targetStatus].length : 0;
    moveIssue(issueId, targetStatus, targetIndex);
  };

  if (loading) {
    return <div className="p-6 text-gray-500 font-medium">Loading Kanban Board...</div>;
  }

  return (
    <div className="flex gap-4 p-6 overflow-x-auto min-h-[calc(100vh-120px)] bg-slate-50">
      {COLUMNS_CONFIG.map((col) => (
        <div
          key={col.id}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, col.id)}
          className="flex-shrink-0 w-72 bg-gray-100 rounded-xl p-4 flex flex-col border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-700 text-sm">{col.label}</h3>
            <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-xs font-semibold">
              {columns[col.id]?.length || 0}
            </span>
          </div>

          <div className="flex-1 flex flex-col gap-2 overflow-y-auto">
            {columns[col.id]?.map((issue) => (
              <div
                key={issue.id}
                draggable
                onDragStart={(e) => handleDragStart(e, issue.id)}
                className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm cursor-grab hover:shadow-md transition duration-150"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-blue-600 tracking-wide">
                    ISSUE-{issue.id}
                  </span>
                  <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                    issue.priority === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                    issue.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {issue.priority}
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-800 leading-snug">
                  {issue.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};