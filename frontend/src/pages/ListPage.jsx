import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProject } from '../context/ProjectContext';
import { IssueTable } from '../components/issues/IssueTable';
import { api } from '../services/api';
import { appCache } from '../services/cache';
import IssueDetailsDrawer from '../components/issues/IssueDetailsDrawer';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import { IconKanban, IconClock, IconPlus, IconBug } from '../components/common/Icons';
import { CreateIssueModal } from '../components/kanban/CreateIssueModal';

export default function ListPage() {
  const { user } = useAuth();
  const { activeProjectId, activeProject, projects } = useProject();

  const cachedIssues = activeProjectId ? appCache.get(`issues_${activeProjectId}`) : null;
  const hasCached = Array.isArray(cachedIssues) && cachedIssues.length > 0;

  const [issues, setIssues] = useState(() => (hasCached ? cachedIssues : []));
  const [projectDevelopers, setProjectDevelopers] = useState([]);
  const [loading, setLoading] = useState(!hasCached);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const role = typeof user?.role === 'string' ? user.role : (user?.role?.value || 'DEVELOPER');
  const isManager = role === 'PROJECT_MANAGER';
  const isTester = role === 'QA_TESTER';
  const isAdmin = role === 'ADMIN';
  const canAssignIssues = isTester;
  const testerHasProject = isTester && projects.some((project) => Number(project.id) === Number(activeProjectId));

  const loadIssues = useCallback((isBackground = false) => {
    if (!activeProjectId) return;
    const currentCached = appCache.get(`issues_${activeProjectId}`);
    const hasData = Array.isArray(currentCached) && currentCached.length > 0;

    if (!isBackground && !hasData) {
      setLoading(true);
    }

    api(`/issues?project_id=${activeProjectId}`)
      .then((res) => {
        const list = res.data || [];
        setIssues(list);
        appCache.set(`issues_${activeProjectId}`, list);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [activeProjectId]);

  useEffect(() => {
    if (!activeProjectId) return;
    const cached = appCache.get(`issues_${activeProjectId}`);
    if (Array.isArray(cached) && cached.length > 0) {
      setIssues(cached);
      setLoading(false);
      loadIssues(true);
    } else {
      loadIssues(false);
    }
  }, [activeProjectId, loadIssues]);

  useEffect(() => {
    if (!activeProjectId) {
      setProjectDevelopers([]);
      return;
    }
    setProjectDevelopers([]);
    api(`/projects/${activeProjectId}/assignees`)
      .then((res) => setProjectDevelopers(res.data || []))
      .catch((err) => {
        console.error('Could not load project developers:', err);
        setProjectDevelopers([]);
      });
  }, [activeProjectId]);

  useEffect(() => {
    if (!activeProjectId) return;
    const unsubscribe = appCache.subscribe(`issues_${activeProjectId}`, (updated) => {
      if (Array.isArray(updated)) {
        setIssues(updated);
      }
    });
    return unsubscribe;
  }, [activeProjectId]);

  const handleCreate = async (formData) => {
    if (isTester && !testerHasProject) {
      alert('You must be assigned to a project before reporting a bug.');
      return;
    }
    try {
      const form = new FormData();
      form.append('project_id', activeProjectId);
      form.append('title', formData.title);
      form.append('description', formData.description || '');
      form.append('priority', formData.priority);
      form.append('status', 'OPEN');
      if (formData.assignee_id) form.append('assignee_id', formData.assignee_id);
      if (formData.story_points) form.append('story_points', formData.story_points);
      if (formData.file) form.append('file', formData.file);

      const res = await api('/issues', { method: 'POST', body: form });
      const created = res?.data;
      if (created) {
        setIssues((prev) => {
          const next = [created, ...prev];
          appCache.set(`issues_${activeProjectId}`, next);
          return next;
        });
      } else {
        loadIssues(true);
      }
    } catch (err) {
      alert(`Could not create issue: ${err.message}`);
    }
  };

  const handleAssignIssue = async (issue, assigneeId) => {
    try {
      const result = await api(`/issues/${issue.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ assignee_id: assigneeId ? Number(assigneeId) : null }),
      });
      const updated = result?.data || result;
      setIssues((current) => {
        const next = current.map((item) => (item.id === issue.id ? { ...item, ...updated } : item));
        appCache.set(`issues_${activeProjectId}`, next);
        return next;
      });
    } catch (err) {
      alert(`Could not assign issue: ${err.message}`);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6">
      <WorkspaceHeader
        title={`${activeProject?.name || 'Sprint'} · Issues Directory`}
        subtitle={`Comprehensive tabular view and defect filtering for ${activeProject?.name || 'Active Project'} (${activeProject?.key || 'PROJ'})`}
        action={
          <div className="flex items-center gap-2">
            {isTester && testerHasProject && (
              <button
                type="button"
                onClick={() => {
                  if (testerHasProject) setIsModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-card transition cursor-pointer"
              >
                <IconBug className="w-3.5 h-3.5" />
                <span>Report Bug (QA)</span>
              </button>
            )}
            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-card shadow-indigo-600/20 transition cursor-pointer"
              >
                <IconPlus className="w-3.5 h-3.5" />
                <span>Create Issue</span>
              </button>
            )}
          </div>
        }
      />

      {loading && issues.length === 0 ? (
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
          assignees={projectDevelopers}
          onAssignIssue={canAssignIssues ? handleAssignIssue : undefined}
          onSelectIssue={setSelectedIssue}
          onDeleteIssue={async (issueId, title) => {
            if (!window.confirm(`Permanently delete "${title}"? This cannot be undone.`)) return;
            try {
              await api(`/issues/${issueId}`, { method: 'DELETE' });
              setIssues((current) => {
                const next = current.filter((i) => i.id !== issueId);
                appCache.set(`issues_${activeProjectId}`, next);
                return next;
              });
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
          readOnly={isManager}
          onUpdated={(updated) => {
            setIssues((current) => {
              const next = current.map((issue) => (issue.id === updated.id ? updated : issue));
              appCache.set(`issues_${activeProjectId}`, next);
              return next;
            });
            setSelectedIssue(updated);
          }}
          onDeleted={(deletedId) => {
            setIssues((current) => {
              const next = current.filter((issue) => issue.id !== deletedId);
              appCache.set(`issues_${activeProjectId}`, next);
              return next;
            });
            setSelectedIssue(null);
          }}
        />
      )}

      {/* Create Issue Modal */}
      {!isManager && (!isTester || testerHasProject) && (
        <CreateIssueModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onCreate={handleCreate}
          projectId={activeProjectId}
          assignees={projectDevelopers}
          canAssign={isTester}
        />
      )}
    </div>
  );
}
