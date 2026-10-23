import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IssueTable } from '../components/issues/IssueTable';
import { api } from '../services/api';
import IssueDetailsDrawer from '../components/issues/IssueDetailsDrawer';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import { IconKanban, IconClock, IconPlus } from '../components/common/Icons';
import { CreateIssueModal } from '../components/kanban/CreateIssueModal';

export default function ListPage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadIssues = () => {
    setLoading(true);
    api('/issues?project_id=1')
      .then((res) => setIssues(res.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadIssues();
  }, []);

  const handleCreate = async (formData) => {
    try {
      const form = new FormData();
      form.append('project_id', '1');
      form.append('title', formData.title);
      form.append('description', formData.description || '');
      form.append('priority', formData.priority);
      form.append('status', 'OPEN');
      if (formData.story_points) form.append('story_points', formData.story_points);
      if (formData.file) form.append('file', formData.file);

      await api('/issues', { method: 'POST', body: form });
      loadIssues();
    } catch (err) {
      alert(`Could not create issue: ${err.message}`);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6">
      <WorkspaceHeader
        title="Sprint Issues Directory"
        subtitle="Comprehensive tabular view, multi-column sorting, and deep defect filtering"
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-card shadow-indigo-600/20 transition cursor-pointer"
            >
              <IconPlus className="w-3.5 h-3.5" />
              <span>Create Issue</span>
            </button>
            <Link
              to="/board"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition cursor-pointer"
            >
              <IconKanban className="w-3.5 h-3.5 text-slate-500" />
              <span>Switch to Board</span>
            </Link>
          </div>
        }
      />

      {loading ? (
        <div className="p-12 flex flex-col items-center justify-center min-h-[50vh] text-slate-500 font-medium bg-white rounded-2xl border border-slate-200/90 shadow-card">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center animate-spin mb-3">
            <IconClock className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-700">Loading Issues List...</p>
          <span className="text-xs text-slate-400 mt-1">Retrieving all sprint defect records</span>
        </div>
      ) : (
        <IssueTable
          issues={issues}
          onSelectIssue={setSelectedIssue}
          onDeleteIssue={async (issueId, title) => {
            if (!window.confirm(`Permanently delete "${title}"? This cannot be undone.`)) return;
            try {
              await api(`/issues/${issueId}`, { method: 'DELETE' });
              setIssues((current) => current.filter((i) => i.id !== issueId));
              if (selectedIssue?.id === issueId) setSelectedIssue(null);
            } catch (err) {
              alert(`Could not delete issue: ${err.message}`);
            }
          }}
        />
      )}

      {/* Drawer */}
      {selectedIssue && (
        <IssueDetailsDrawer
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onUpdated={(updated) => {
            setIssues((current) =>
              current.map((issue) => (issue.id === updated.id ? updated : issue))
            );
            setSelectedIssue(updated);
          }}
          onDeleted={(deletedId) => {
            setIssues((current) => current.filter((issue) => issue.id !== deletedId));
            setSelectedIssue(null);
          }}
        />
      )}

      {/* Create Issue Modal */}
      <CreateIssueModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}
