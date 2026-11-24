import React, { useEffect, useState, useRef } from 'react';
import { api } from '../../services/api';
import { appCache } from '../../services/cache';
import { useAuth } from '../../context/AuthContext';
import CommentStream from './CommentStream';
import AttachmentUpload from './AttachmentUpload';
import UserAvatar from '../common/UserAvatar';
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

export default function IssueDetailsDrawer({ issue: propIssue, onClose, onUpdated, onDeleted, readOnly = false }) {
  if (!propIssue) return null;

  const { user } = useAuth();
  const [issue, setIssue] = useState(propIssue);
  const [users, setUsers] = useState([]);
  const [description, setDescription] = useState(propIssue?.description || '');
  const [editingDescription, setEditingDescription] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setIssue(propIssue);
    setDescription(propIssue?.description || '');
  }, [propIssue]);

  const userRole = typeof user?.role === 'string' ? user.role : (user?.role?.value || 'DEVELOPER');
  const isAdmin = userRole === 'ADMIN';
  const isManagerUser = userRole === 'PROJECT_MANAGER' || isAdmin;
  const isManager = userRole === 'PROJECT_MANAGER' || readOnly;
  const isDeveloper = userRole === 'DEVELOPER';
  const isTester = userRole === 'QA_TESTER';

  // Check if current story points is 0 (Burned down / Delivered)
  const isZeroPointIssue = Number(issue.story_points) === 0;

  // শুধুমাত্র যে ডেভেলপার এই ইস্যুতে অ্যাসাইন করা সে-ই রিভাইজ করতে পারবে
  const isAssignedDeveloper = isDeveloper && (
    Number(issue.assignee_id) === Number(user?.id) ||
    Number(issue.assignee?.id) === Number(user?.id)
  );

  const canDelete =
    !readOnly && (
      ['ADMIN'].includes(userRole) ||
      (user && (user.id === issue.reporter_id || user.id === issue.reporter?.id))
    );

  useEffect(() => {
    const onKeyDown = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    if (issue.project_id) {
      const cacheKey = `project_members_${issue.project_id}`;
      const cached = appCache.get(cacheKey);
      if (Array.isArray(cached) && cached.length > 0) {
        setUsers(cached);
      } else {
        api(`/projects/${issue.project_id}/members`)
          .then((res) => {
            const rawMembers = res.members || res.data?.members || [];
            const projectDevs = rawMembers.filter((u) => {
              const role = (u.role?.value || u.role || '').toUpperCase();
              return role === 'DEVELOPER';
            });
            appCache.set(cacheKey, projectDevs);
            setUsers(projectDevs);
          })
          .catch(() => setUsers([]));
      }
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [issue.id, issue.project_id]);

  async function update(fields) {
    setSaving(true);
    setError('');
    const optimistic = { ...issue, ...fields };
    setIssue(optimistic);
    try {
      const result = await api(`/issues/${issue.id}`, { method: 'PATCH', body: JSON.stringify(fields) });
      const updatedData = result?.data || result;
      const merged = { ...optimistic, ...updatedData };
      setIssue(merged);
      if (issue.project_id) {
        appCache.delete(`issues_${issue.project_id}`);
        appCache.delete(`dashboard_${issue.project_id}`);
        appCache.delete(`burndown_${issue.project_id}`);
      }
      onUpdated?.(merged);
      return true;
    } catch (err) {
      setIssue(propIssue);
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
      if (issue.project_id) {
        appCache.delete(`issues_${issue.project_id}`);
        appCache.delete(`dashboard_${issue.project_id}`);
        appCache.delete(`burndown_${issue.project_id}`);
      }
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
            {/* Manager Action Trigger when 0 SP is reached */}
            {isZeroPointIssue && isManagerUser && (
              issue.status === 'CLOSED' ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => update({ status: 'OPEN', story_points: issue.dev_story_points ?? (issue.initial_story_points ?? 1) })}
                  title="Manager Action: Reopen defect and restore scope points"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-700 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-xl transition cursor-pointer shadow-2xs"
                >
                  <IconClock className="w-3.5 h-3.5" />
                  <span>{saving ? 'Updating…' : 'Manager: Reopen & Restore SP'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => update({ status: 'CLOSED' })}
                  title="Manager Action: Approve 0 SP resolution & Finalize Sprint Closure"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 rounded-xl transition cursor-pointer shadow-2xs ring-2 ring-emerald-500/20"
                >
                  <IconCheck className="w-3.5 h-3.5" />
                  <span>{saving ? 'Finalizing…' : 'Manager: Approve & Close (0 SP)'}</span>
                </button>
              )
            )}

            {!isManager && !isZeroPointIssue && (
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
            {/* Description */}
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
              <span className="block mb-1.5 text-[10px] font-bold tracking-[.1em] text-slate-400 uppercase">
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
                Assignee
              </span>
              <select
                value={issue.assignee?.id || issue.assignee_id || ''}
                disabled={readOnly || saving}
                onChange={(e) => update({ assignee_id: e.target.value ? Number(e.target.value) : null })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 disabled:text-slate-500 shadow-2xs cursor-pointer"
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} (DEVELOPER)
                  </option>
                ))}
              </select>
            </div>

            {/* Two-Stage Story Points Estimation Panel */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold tracking-[.1em] text-slate-400 uppercase block">
                    Sprint Story Points
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xl font-black text-slate-900 font-mono">
                      {issue.story_points ?? (issue.dev_story_points ?? (issue.initial_story_points ?? 1))} SP
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                      Final Planning Weight
                    </span>
                  </div>
                </div>

                {issue.dev_story_points && issue.initial_story_points && Number(issue.dev_story_points) !== Number(issue.initial_story_points) && (
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                    Revised: {issue.initial_story_points} → {issue.dev_story_points} SP
                  </span>
                )}
              </div>

              {/* Two Steps: Stage 1 (QA) & Stage 2 (Developer) */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                {/* Stage 1: QA / Initial Estimate */}
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">
                      Stage 1 · QA / Tester
                    </span>
                    <span className="text-[9px] font-bold bg-slate-200/70 text-slate-600 px-1 rounded">
                      Initial
                    </span>
                  </div>
                  <div className="text-sm font-black text-slate-800 font-mono">
                    {issue.initial_story_points ?? issue.story_points ?? 1} SP
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">Defect scope estimate</p>
                </div>

                {/* Stage 2: Developer / Final Revision */}
                <div className={`p-2.5 rounded-xl border ${issue.dev_story_points ? 'bg-indigo-50/50 border-indigo-200' : 'bg-slate-50 border-slate-200/80'}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-indigo-700 uppercase">
                      Stage 2 · Developer
                    </span>
                    <span className={`text-[9px] font-bold px-1 rounded ${issue.dev_story_points ? 'bg-indigo-600 text-white' : 'bg-slate-200/70 text-slate-600'}`}>
                      {issue.dev_story_points ? 'Revised' : 'Pending'}
                    </span>
                  </div>
                  <div className="text-sm font-black text-indigo-900 font-mono">
                    {issue.dev_story_points ? `${issue.dev_story_points} SP` : 'Same as QA'}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">Technical code effort</p>
                </div>
              </div>

              {/* Developer Revision Controls - ONLY the assigned developer can revise, and ONLY ONCE */}
              {isAssignedDeveloper && !readOnly && !issue.dev_story_points && (
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-700">
                      Revise Developer Story Points (One-Time Finalize):
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[1, 2, 3, 5, 8, 13, 21].map((pts) => {
                      return (
                        <button
                          key={pts}
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to finalize technical effort to ${pts} SP? Once set, it is locked and cannot be changed repeatedly.`)) {
                              update({ dev_story_points: pts, story_points: pts });
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer bg-white hover:bg-indigo-50 hover:border-indigo-300 border-slate-200 text-slate-700 shadow-2xs"
                        >
                          {pts} SP
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-amber-600 mt-1.5 font-medium">
                    ⚠️ Note: Story points can only be revised once to prevent repeated changes.
                  </p>
                </div>
              )}

              {/* Locked Badge if Already Revised */}
              {issue.dev_story_points && (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-500">
                    Story Points Status:
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span>🔒 Finalized &amp; Locked ({issue.dev_story_points} SP)</span>
                  </span>
                </div>
              )}

              {/* Automatic Story Points Reduction & Manager Escalation Notice */}
              {isZeroPointIssue && (
                <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 space-y-1.5 mt-2">
                  <div className="flex items-center gap-1.5 text-xs font-black">
                    <span className="w-2 h-2 rounded-full bg-purple-600 animate-pulse" />
                    <span>0 SP Automatic Escalation Alert</span>
                  </div>
                  <p className="text-[11px] text-purple-800 leading-relaxed">
                    Story points have automatically burned down to <strong>0 SP</strong>. This issue is escalated directly to the <strong>Project Manager</strong> for sprint audit, verification, and closure approval.
                  </p>
                  {isManagerUser && (
                    <div className="pt-1.5 border-t border-purple-200/80 flex items-center gap-2">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => update({ status: 'CLOSED' })}
                        className="px-2.5 py-1 text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-2xs transition cursor-pointer"
                      >
                        Approve &amp; Close Issue
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => update({ status: 'IN_PROGRESS', story_points: issue.dev_story_points ?? 1 })}
                        className="px-2.5 py-1 text-xs font-bold bg-white hover:bg-purple-100 text-purple-700 border border-purple-300 rounded-lg transition cursor-pointer"
                      >
                        Reject &amp; Reopen
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Notice for non-assigned users */}
              {!isAssignedDeveloper && !issue.dev_story_points && (
                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 italic">
                  {issue.assignee?.name 
                    ? `Only assigned developer (${issue.assignee.name}) can revise story points.`
                    : 'Assign a developer to revise story points.'}
                </div>
              )}
            </div>

            {/* Reporter */}
            <div>
              <span className="mb-1.5 block text-[10px] font-bold tracking-[.1em] text-slate-400 uppercase">
                Reporter
              </span>
              <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-semibold text-slate-700 shadow-2xs">
                <UserAvatar user={issue.reporter} className="w-5 h-5 rounded-full text-[9px]" />
                <span className="truncate">{issue.reporter?.name || 'Workspace User'}</span>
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
