import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import CommentStream from './CommentStream';
import AttachmentUpload from './AttachmentUpload';
import AiDebugAssistant from '../ai/AiDebugAssistant';
import {
  IconClose,
  IconEdit,
  IconCheck,
  IconBug,
  IconUser,
  IconClock,
  IconShield,
  IconTrash,
  IconArrowLeft,
} from '../common/Icons';

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const label = (value = '') =>
  value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
const date = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

export default function IssueDetailsDrawer({ issue, onClose, onUpdated, onDeleted, readOnly = false, canAssign = false }) {
  if (!issue) return null;

  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [description, setDescription] = useState(issue?.description || '');
  const [editingDescription, setEditingDescription] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const userRole = typeof user?.role === 'string' ? user.role : (user?.role?.value || 'DEVELOPER');
  const isManager = userRole === 'PROJECT_MANAGER' || readOnly;
  const isDeveloper = userRole === 'DEVELOPER';
  const isTester = userRole === 'QA_TESTER';
  const isAdmin = userRole === 'ADMIN';
  const canDelete =
    !readOnly && (
      ['ADMIN'].includes(userRole) ||
      (user && (user.id === issue.reporter_id || user.id === issue.reporter?.id))
    );

  useEffect(() => {
    const onKeyDown = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    if (canAssign && issue.project_id) {
      api(`/projects/${issue.project_id}/members`)
        .then((result) => setUsers((result.members || []).filter((member) => member.role === 'DEVELOPER')))
        .catch((err) => setError(err.message || 'Could not load project developers.'));
    } else {
      setUsers([]);
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [issue.id, issue.project_id, canAssign]);

  async function update(fields) {
    setSaving(true);
    setError('');
    try {
      const result = await api(`/issues/${issue.id}`, { method: 'PATCH', body: JSON.stringify(fields) });
      const updatedData = result?.data || result;
      onUpdated?.({ ...issue, ...updatedData });
      return true;
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
    return false;
  }

  async function saveDescription() {
    if (await update({ description })) setEditingDescription(false);
  }

  async function handleDeleteIssue() {
    const issueKey = issue.key || `ISSUE-${issue.id}`;
    if (!window.confirm(`Are you sure you want to permanently delete "${issue.title}" (${issueKey})? This cannot be undone.`)) {
      return;
    }
    setDeleting(true);
    setError('');
    try {
      await api(`/issues/${issue.id}`, { method: 'DELETE' });
      onDeleted?.(issue.id);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to delete issue.');
      setDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs animate-fade-in"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="issue-drawer-title"
        className="flex h-full w-full max-w-4xl flex-col overflow-hidden bg-white shadow-elevated border-l border-slate-200 animate-slide-in"
      >
        {/* Drawer Top Header */}
        <header className="flex items-start justify-between gap-4 border-b border-slate-200/90 px-6 py-4 bg-slate-50/50">
          <div className="flex items-start gap-3 min-w-0">
            {/* Back to Board Button */}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-indigo-600 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition cursor-pointer shadow-2xs mt-0.5 shrink-0"
              title="Return to Kanban Board"
            >
              <IconArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back to Board</span>
            </button>

            <div className="min-w-0">
              <div className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                <span className="text-indigo-600">{issue.project?.name || 'SBTS Pro'}</span>
                <span>·</span>
                <span className="bg-slate-200/70 text-slate-700 px-1.5 py-0.2 rounded font-bold">
                  {issue.key || `ISSUE-${issue.id}`}
                </span>
              </div>
              <h2 id="issue-drawer-title" className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                {issue.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isManager && (
              issue.status === 'CLOSED' ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => update({ status: 'OPEN' })}
                  title="Reopen Issue"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-700 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition cursor-pointer disabled:opacity-50"
                >
                  <IconClock className="w-3.5 h-3.5" />
                  <span>{saving ? 'Updating…' : 'Reopen Issue'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => update({ status: 'CLOSED' })}
                  title="Mark this issue as Closed"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl transition cursor-pointer disabled:opacity-50"
                >
                  <IconCheck className="w-3.5 h-3.5" />
                  <span>{saving ? 'Closing…' : 'Close Issue'}</span>
                </button>
              )
            )}

            {canDelete && (
              <button
                type="button"
                onClick={handleDeleteIssue}
                disabled={deleting}
                title="Delete Issue"
                aria-label="Delete issue"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-600 hover:text-white hover:bg-rose-600 bg-rose-50 border border-rose-200 rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                <IconTrash className="w-3.5 h-3.5" />
                <span>{deleting ? 'Deleting…' : 'Delete'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close issue details"
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition cursor-pointer"
            >
              <IconClose className="w-5 h-5" />
            </button>
          </div>
        </header>

        {readOnly && (
          <div className="bg-amber-50 px-6 py-2.5 border-b border-amber-200 text-amber-800 text-xs font-bold flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>Project Manager View-Only: Issues cannot be modified or deleted on the Kanban board.</span>
            </div>
          </div>
        )}

        {/* Drawer Body Grid */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,7fr)_minmax(280px,3fr)]">
          {/* Main Column */}
          <div className="space-y-6 px-6 py-6 overflow-y-auto">
            {/* 1. AI Debug Assistant */}
            <AiDebugAssistant issue={issue} />

            {/* 2. Description */}
            <section className="space-y-2.5 bg-slate-50/50 p-4 rounded-2xl border border-slate-200/80">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold tracking-[.1em] text-slate-500 uppercase">
                  Description & Reproduction Steps
                </h3>
                {!readOnly && (
                  editingDescription ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDescription(issue.description || '');
                          setEditingDescription(false);
                        }}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={saveDescription}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingDescription(true)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                    >
                      <IconEdit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  )
                )}
              </div>

              {editingDescription ? (
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  className="w-full rounded-xl border border-slate-300 p-3 text-xs leading-relaxed outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 bg-white"
                  placeholder="Describe the issue behavior, logs, and replication steps…"
                />
              ) : (
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-700 font-normal">
                  {issue.description || 'No description provided for this defect.'}
                </p>
              )}
            </section>

            {/* 3. Attachments */}
            <AttachmentUpload issueId={issue.id} />

            {/* 4. Comments & Activity Stream */}
            <CommentStream issueId={issue.id} />
          </div>

          {/* Right Sidebar Details */}
          <aside className="space-y-5 border-t border-slate-200 bg-slate-50/80 px-6 py-6 lg:border-l lg:border-t-0 overflow-y-auto text-xs">
            {/* Workflow Status Selector */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold tracking-[.1em] text-slate-400 uppercase">
                  Workflow Status
                </span>
                {isManager ? (
                  <span className="text-[10px] text-amber-600 font-semibold">View Only</span>
                ) : (
                  <span className="text-[10px] text-slate-400 font-medium">Click to change</span>
                )}
              </div>

              {isManager ? (
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-2xs">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      issue.status === 'CLOSED'
                        ? 'bg-slate-400'
                        : issue.status === 'RESOLVED'
                        ? 'bg-emerald-500'
                        : issue.status === 'IN_REVIEW'
                        ? 'bg-purple-500'
                        : issue.status === 'IN_PROGRESS'
                        ? 'bg-amber-500'
                        : 'bg-sky-500'
                    }`}
                  />
                  <span>{label(issue.status || 'OPEN')}</span>
                </div>
              ) : (
                <div className="space-y-2">
                  <select
                    value={issue.status || 'OPEN'}
                    disabled={saving}
                    onChange={(e) => {
                      const nextStatus = e.target.value;
                      if (isDeveloper && nextStatus === 'RESOLVED') {
                        alert('⚠️ Role Restriction: Developers cannot resolve issues. Please move to IN REVIEW for QA verification.');
                        return;
                      }
                      if (isTester && nextStatus === 'IN_PROGRESS') {
                        alert('⚠️ Role Restriction: QA Testers do not write implementation code.');
                        return;
                      }
                      update({ status: nextStatus });
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 disabled:text-slate-500 shadow-2xs cursor-pointer"
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS" disabled={isTester}>
                      In Progress {isTester ? '(Developers only)' : ''}
                    </option>
                    <option value="IN_REVIEW">In Review</option>
                    <option value="RESOLVED" disabled={isDeveloper}>
                      Resolved {isDeveloper ? '(QA verification required)' : ''}
                    </option>
                    <option value="CLOSED">Closed (Finished / Verified)</option>
                  </select>

                  {issue.status !== 'CLOSED' ? (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => update({ status: 'CLOSED' })}
                      className="w-full py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <IconCheck className="w-3.5 h-3.5" />
                      <span>{saving ? 'Updating…' : 'Quick Mark as Closed'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => update({ status: 'OPEN' })}
                      className="w-full py-1.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <IconClock className="w-3.5 h-3.5" />
                      <span>{saving ? 'Updating…' : 'Reopen Issue'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Priority Selector */}
            <div>
              <span className="mb-1.5 block text-[10px] font-bold tracking-[.1em] text-slate-400 uppercase">
                Priority
              </span>
              <select
                value={issue.priority || 'MEDIUM'}
                disabled={readOnly || saving}
                onChange={(e) => update({ priority: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 disabled:text-slate-500"
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {label(priority)}
                  </option>
                ))}
              </select>
            </div>

            {/* Assignee Selector */}
            <div>
              <span className="mb-1.5 block text-[10px] font-bold tracking-[.1em] text-slate-400 uppercase">
                {canAssign ? 'Assign Developer' : 'Assignee'}
              </span>
              {canAssign ? (
                <select
                  value={issue.assignee?.id || issue.assignee_id || ''}
                  disabled={saving}
                  onChange={(e) => update({ assignee_id: e.target.value ? Number(e.target.value) : null })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 disabled:text-slate-500 shadow-2xs cursor-pointer"
                >
                  <option value="">Unassigned</option>
                  {(issue.assignee?.id || issue.assignee_id) && !users.some((member) => member.id === (issue.assignee?.id || issue.assignee_id)) && (
                    <option value={issue.assignee?.id || issue.assignee_id}>
                      {issue.assignee?.name || 'Current assignee'} · current
                    </option>
                  )}
                  {users.map((developer) => (
                    <option key={developer.id} value={developer.id}>
                      {developer.name} · Developer
                    </option>
                  ))}
                </select>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
                  {issue.assignee?.name || 'Unassigned'}
                </div>
              )}
              {canAssign && <p className="mt-1.5 text-[10px] text-slate-400">Choose a developer assigned to this project.</p>}
            </div>

            {/* Story Points */}
            <div>
              <span className="mb-1.5 block text-[10px] font-bold tracking-[.1em] text-slate-400 uppercase">
                Story Points
              </span>
              <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono font-bold text-slate-800 shadow-2xs">
                {issue.story_points ?? '1'} SP
              </div>
            </div>

            {/* Reporter */}
            <div>
              <span className="mb-1.5 block text-[10px] font-bold tracking-[.1em] text-slate-400 uppercase">
                Reporter
              </span>
              <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-semibold text-slate-700 shadow-2xs">
                {issue.reporter?.name || 'Workspace User'}
              </div>
            </div>

            {/* Timestamps */}
            <div className="space-y-2.5 border-t border-slate-200 pt-4 text-[11px]">
              <div>
                <span className="block text-[10px] font-bold tracking-[.1em] text-slate-400 uppercase">
                  Created
                </span>
                <span className="text-slate-600 mt-0.5 block">{date(issue.created_at)}</span>
              </div>
              <div>
                <span className="block text-[10px] font-bold tracking-[.1em] text-slate-400 uppercase">
                  Last Updated
                </span>
                <span className="text-slate-600 mt-0.5 block">{date(issue.updated_at)}</span>
              </div>
            </div>

            {/* Danger Zone: Delete Issue */}
            {canDelete && (
              <div className="pt-4 border-t border-slate-200">
                <span className="mb-2 block text-[10px] font-bold tracking-[.1em] text-rose-500 uppercase">
                  Danger Zone
                </span>
                <button
                  type="button"
                  onClick={handleDeleteIssue}
                  disabled={deleting}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 hover:text-white hover:bg-rose-600 bg-rose-50 border border-rose-200 rounded-xl transition cursor-pointer disabled:opacity-50"
                >
                  <IconTrash className="w-4 h-4" />
                  <span>{deleting ? 'Deleting Issue…' : 'Delete This Issue'}</span>
                </button>
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-xl bg-rose-50 p-2.5 text-xs text-rose-700 border border-rose-200">
                {error}
              </p>
            )}
            {saving && <p className="text-xs text-indigo-600 animate-pulse font-semibold">Updating issue details…</p>}
          </aside>
        </div>
      </aside>
    </div>
  );
}
