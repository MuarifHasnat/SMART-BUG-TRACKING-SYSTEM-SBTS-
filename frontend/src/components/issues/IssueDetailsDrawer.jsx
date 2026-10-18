import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import CommentStream from './CommentStream';
import AttachmentUpload from './AttachmentUpload';

const STATUSES = ['OPEN', 'IN_PROGRESS', 'IN_REVIEW', 'RESOLVED', 'CLOSED'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const label = (value = '') => value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
const date = (value) => value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

export default function IssueDetailsDrawer({ issue, onClose, onUpdated }) {
  const [users, setUsers] = useState([]);
  const [description, setDescription] = useState(issue.description || '');
  const [editingDescription, setEditingDescription] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    api('/users').then((result) => setUsers(result.data || [])).catch(() => {});
    return () => { window.removeEventListener('keydown', onKeyDown); document.body.style.overflow = ''; };
  }, [issue.id]);

  async function update(fields) {
    setSaving(true);
    setError('');
    try {
      const result = await api(`/issues/${issue.id}`, { method: 'PATCH', body: JSON.stringify(fields) });
      onUpdated?.({ ...issue, ...result.data });
      return true;
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
    return false;
  }

  async function saveDescription() {
    if (await update({ description })) setEditingDescription(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[2px]" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside role="dialog" aria-modal="true" aria-labelledby="issue-drawer-title" className="flex h-full w-full max-w-[1080px] flex-col overflow-hidden bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-6 border-b border-slate-200 px-6 py-5 md:px-8">
          <div className="min-w-0"><div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.14em] text-slate-400"><span>{issue.project?.name || 'Smart Bug Tracking System'}</span><span>·</span><span>ISSUE-{issue.id}</span></div><h2 id="issue-drawer-title" className="text-xl font-bold leading-snug text-slate-900 md:text-2xl">{issue.title}</h2></div>
          <button onClick={onClose} aria-label="Close issue details" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50">✕</button>
        </header>
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,7fr)_minmax(230px,3fr)]">
          <div className="space-y-8 px-6 py-6 md:px-8">
            <section className="space-y-3"><div className="flex items-center justify-between"><h3 className="text-xs font-bold tracking-[.12em] text-slate-500">DESCRIPTION</h3>{editingDescription ? <div className="flex gap-2"><button onClick={() => { setDescription(issue.description || ''); setEditingDescription(false); }} className="text-xs font-semibold text-slate-500">Cancel</button><button disabled={saving} onClick={saveDescription} className="text-xs font-bold text-blue-600">Save</button></div> : <button onClick={() => setEditingDescription(true)} className="text-xs font-semibold text-blue-600">Edit</button>}</div>
              {editingDescription ? <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={6} className="w-full rounded-xl border border-slate-200 p-3 text-sm leading-6 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" placeholder="Describe the issue…" /> : <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">{issue.description || 'No description provided.'}</p>}
            </section>
            <AttachmentUpload issueId={issue.id} />
            {Array.isArray(issue.linked_prs) && issue.linked_prs.length > 0 && <section className="space-y-3"><h3 className="text-xs font-bold tracking-[.12em] text-slate-500">LINKED PULL REQUESTS</h3><div className="flex flex-wrap gap-2">{issue.linked_prs.map((pr) => <a key={pr.url || pr.number} href={pr.url} target="_blank" rel="noreferrer" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">⑂ {pr.title || `#${pr.number}`} · {pr.status || 'Open'}</a>)}</div></section>}
            <CommentStream issueId={issue.id} />
          </div>
          <aside className="space-y-6 border-t border-slate-200 bg-slate-50/70 px-6 py-6 lg:border-l lg:border-t-0">
            {/* STATUS: শুধু দেখা যাবে (Read-only), পরিবর্তন কেবল কানবান বোর্ডে ড্র্যাগ করে হবে */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold tracking-[.12em] text-slate-500">STATUS</span>
                <span className="text-[10px] text-slate-400 font-medium">Read-only (Drag on Board)</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-800 shadow-xs">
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
                      : 'bg-blue-500'
                  }`}
                />
                <span>{label(issue.status || 'OPEN')}</span>
              </div>
            </div>

            <label className="block"><span className="mb-2 block text-[11px] font-bold tracking-[.12em] text-slate-500">PRIORITY</span><select value={issue.priority || 'MEDIUM'} disabled={saving} onChange={(e) => update({ priority: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-blue-400">{PRIORITIES.map((priority) => <option key={priority} value={priority}>{label(priority)}</option>)}</select></label>
            <label className="block"><span className="mb-2 block text-[11px] font-bold tracking-[.12em] text-slate-500">ASSIGNEE</span><select value={issue.assignee?.id || ''} disabled={saving} onChange={(e) => update({ assignee_id: e.target.value || null })} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400"><option value="">Unassigned</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name} · {label(user.role?.value || user.role)}</option>)}</select></label>
            <div><span className="mb-2 block text-[11px] font-bold tracking-[.12em] text-slate-500">REPORTER</span><div className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-700">{issue.reporter?.name || 'Unknown'}</div></div>
            <div><span className="mb-2 block text-[11px] font-bold tracking-[.12em] text-slate-500">STORY POINTS</span><div className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-700">{issue.story_points ?? '—'}</div></div>
            <div className="space-y-3 border-t border-slate-200 pt-5"><div><span className="block text-[11px] font-bold tracking-[.12em] text-slate-500">CREATED</span><time className="mt-1 block text-sm text-slate-700">{date(issue.created_at)}</time></div><div><span className="block text-[11px] font-bold tracking-[.12em] text-slate-500">UPDATED</span><time className="mt-1 block text-sm text-slate-700">{date(issue.updated_at)}</time></div></div>
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
            {saving && <p className="text-xs text-slate-400">Saving changes…</p>}
          </aside>
        </div>
      </aside>
    </div>
  );
}
