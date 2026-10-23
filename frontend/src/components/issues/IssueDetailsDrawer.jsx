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

export default function IssueDetailsDrawer({ issue, onClose, onUpdated, onDeleted }) {
  if (!issue) return null;

  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [description, setDescription] = useState(issue?.description || '');
  const [editingDescription, setEditingDescription] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const userRole = typeof user?.role === 'string' ? user.role : (user?.role?.value || 'DEVELOPER');
  const canDelete =
    ['ADMIN', 'PROJECT_MANAGER'].includes(userRole) ||
    (user && (user.id === issue.reporter_id || user.id === issue.reporter?.id));

  useEffect(() => {
    const onKeyDown = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    api('/users').then((result) => setUsers(result.data || [])).catch(() => {});
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [issue.id]);

  async function update(fields) {
    setSaving(true);
    setError('');
    try {
      const result = await api(`/issues/${issue.id}`, { method: 'PATCH', body: JSON.stringify(fields) });
      onUpdated?.({ ...issue, ...result.data });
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
        <header className="flex items-start justify-between gap-6 border-b border-slate-200/90 px-6 py-4 bg-slate-50/50">
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              <span className="text-indigo-600">{issue.project?.name || 'SBTS Pro'}</span>
              <span>·</span>
              <span className="bg-slate-200/70 text-slate-700 px-1.5 py-0.2 rounded font-bold">
                {issue.key || `ISSUE-${issue.id}`}
              </span>
            </div>
            <h2 id="issue-drawer-title" className="text-lg md:text-xl font-black text-slate-900 leading-tight">
              {issue.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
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
                {editingDescription ? (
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
            {/* Status (Read-only as per engineering rule) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold tracking-[.1em] text-slate-400 uppercase">
                  Workflow Status
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Kanban Controlled</span>
              </div>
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
            </div>

            {/* Priority Selector */}
            <div>
              <span className="mb-1.5 block text-[10px] font-bold tracking-[.1em] text-slate-400 uppercase">
                Priority
              </span>
              <select
                value={issue.priority || 'MEDIUM'}
                disabled={saving}
                onChange={(e) => update({ priority: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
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
                Assignee
              </span>
              <select
                value={issue.assignee?.id || ''}
                disabled={saving}
                onChange={(e) => update({ assignee_id: e.target.value || null })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} · {label(user.role?.value || user.role)}
                  </option>
                ))}
              </select>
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
