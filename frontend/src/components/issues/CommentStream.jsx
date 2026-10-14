import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { api } from '../../services/api';
import { useWebSocket } from '../../context/WebSocketContext';
import { useAuth } from '../../context/AuthContext';

const initials = (name = '') => name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?';
const roleName = (role = '') => role.toString().replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function CommentStream({ issueId }) {
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const echo = useWebSocket();
  const { user } = useAuth();

  useEffect(() => {
    let active = true;
    setLoading(true);
    api(`/issues/${issueId}/comments`).then((result) => {
      if (active) setComments(result.data || []);
    }).catch((err) => active && setError(err.message)).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [issueId]);

  useEffect(() => {
    if (!echo || !issueId) return undefined;
    const channel = echo.private(`issue.${issueId}`);
    const receive = ({ comment }) => setComments((current) => current.some((item) => item.id === comment.id) ? current : [...current, comment]);
    channel.listen('.comment.created', receive);
    return () => { channel.stopListening('.comment.created', receive); echo.leave(`private-issue.${issueId}`); };
  }, [echo, issueId]);

  async function submit(event) {
    event.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    setError('');
    try {
      const result = await api(`/issues/${issueId}/comments`, { method: 'POST', body: JSON.stringify({ body: body.trim() }) });
      setComments((current) => current.some((item) => item.id === result.data.id) ? current : [...current, result.data]);
      setBody('');
    } catch (err) { setError(err.message); }
    finally { setSending(false); }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between"><h3 className="text-xs font-bold tracking-[.12em] text-slate-500">ACTIVITY</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-500">{comments.length}</span></div>
      {loading ? <p className="text-sm text-slate-400">Loading comments…</p> : comments.length === 0 ? <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No comments yet. Start the conversation.</p> :
        <div className="space-y-3">{comments.map((comment) => <article key={comment.id} className="flex gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">{initials(comment.user?.name)}</div>
          <div className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="mb-2 flex flex-wrap items-center gap-2"><strong className="text-sm text-slate-800">{comment.user?.name || 'Team member'}</strong><span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500">{roleName(comment.user?.role)}</span><time className="ml-auto text-[11px] text-slate-400">{comment.created_at ? new Date(comment.created_at).toLocaleString() : 'Just now'}</time></div>
            <div className="prose prose-sm max-w-none break-words text-slate-600"><ReactMarkdown>{comment.body || ''}</ReactMarkdown></div>
          </div>
        </article>)}</div>}
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      <form onSubmit={submit} className="flex items-start gap-3">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">{initials(user?.name)}</div>
        <div className="min-w-0 flex-1">
          <textarea aria-label="Add a comment" value={body} onChange={(event) => setBody(event.target.value)} rows={3} maxLength={10000} placeholder="Add a comment… Markdown is supported." className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
          <div className="mt-2 flex justify-end"><button disabled={sending || !body.trim()} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50">{sending ? 'Posting…' : 'Comment'}</button></div>
        </div>
      </form>
    </section>
  );
}
