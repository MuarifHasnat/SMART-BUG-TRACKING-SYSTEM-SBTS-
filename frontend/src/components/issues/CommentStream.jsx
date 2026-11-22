import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { api } from '../../services/api';
import { useWebSocket } from '../../context/WebSocketContext';
import { useAuth } from '../../context/AuthContext';
import { appCache } from '../../services/cache';
import { IconMessage, IconClock, IconUser, IconTrash } from '../common/Icons';

const initials = (name = '') =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || '?';

const roleName = (role = '') =>
  role
    .toString()
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const getAvatarGradient = (name = '') => {
  const gradients = [
    'from-indigo-500 to-purple-600',
    'from-blue-500 to-cyan-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
  ];
  const charCode = (name || '').charCodeAt(0) || 0;
  return gradients[charCode % gradients.length];
};

export default function CommentStream({ issueId }) {
  const cacheKey = `comments_${issueId}`;
  const cachedComments = issueId ? appCache.get(cacheKey) : null;
  const hasCachedComments = Array.isArray(cachedComments);
  const [comments, setComments] = useState(() => (hasCachedComments ? cachedComments : []));
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(!hasCachedComments);
  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const echo = useWebSocket();
  const { user } = useAuth();

  const fetchComments = async () => {
    try {
      const result = await api(`/issues/${issueId}/comments`);
      const nextComments = result.data || [];
      setComments(nextComments);
      appCache.set(cacheKey, nextComments);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  // ব্যাকএন্ড থেকে কমেন্ট লোড করা
  useEffect(() => {
    const cached = appCache.get(cacheKey);
    if (Array.isArray(cached)) {
      setComments(cached);
      setLoading(false);
    } else {
      setComments([]);
      setLoading(true);
    }
    fetchComments();
  }, [issueId]);

  // রিয়েল-টাইম WebSocket লিসেনার
  useEffect(() => {
    if (!echo || !issueId) return undefined;
    const channel = echo.private(`issue.${issueId}`);
    const receive = ({ comment }) =>
      setComments((current) => {
        if (current.some((item) => item.id === comment.id)) return current;
        const next = [...current, comment];
        appCache.set(`comments_${issueId}`, next);
        return next;
      });
    channel.listen('.comment.created', receive);
    return () => {
      channel.stopListening('.comment.created', receive);
      echo.leave(`private-issue.${issueId}`);
    };
  }, [echo, issueId]);

  // নতুন কমেন্ট সাবমিট করা (Optimistic UI: সাথে সাথে অ্যাড হবে)
  async function submit(event) {
    event.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) return;

    setSending(true);
    setError('');

    const tempId = `temp-${Date.now()}`;
    const optimisticComment = {
      id: tempId,
      body: trimmed,
      user_id: user?.id,
      user: {
        id: user?.id,
        name: user?.name || 'You',
        role: user?.role,
      },
      created_at: new Date().toISOString(),
    };

    // UI-তে সাথে সাথে কমেন্টটি রেন্ডার করা
      setComments((prev) => {
        const next = [...prev, optimisticComment];
        appCache.set(cacheKey, next);
        return next;
      });
    setBody('');

    try {
      const result = await api(`/issues/${issueId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ body: trimmed }),
      });

      const serverComment = result.data;
      setComments((prev) => {
        const next = prev.map((item) => (item.id === tempId ? (serverComment || item) : item));
        appCache.set(cacheKey, next);
        return next;
      });
    } catch (err) {
      // ব্যর্থ হলে টেম্পরারি কমেন্ট সরিয়ে আগের টেক্সট ফিরিয়ে আনা
      setComments((prev) => {
        const next = prev.filter((item) => item.id !== tempId);
        appCache.set(cacheKey, next);
        return next;
      });
      setBody(trimmed);
      setError(err.message || 'Could not post comment. Please try again.');
    } finally {
      setSending(false);
    }
  }

  // কমেন্ট ডিলিট করা
  async function handleDeleteComment(commentId) {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;
    setDeletingId(commentId);
    try {
      await api(`/issues/${issueId}/comments/${commentId}`, { method: 'DELETE' });
      setComments((current) => {
        const next = current.filter((item) => item.id !== commentId);
        appCache.set(cacheKey, next);
        return next;
      });
    } catch (err) {
      alert(`Could not delete comment: ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <h3 className="text-xs font-bold tracking-[.1em] text-slate-500 uppercase flex items-center gap-1.5">
          <IconMessage className="w-3.5 h-3.5 text-indigo-500" />
          <span>Discussion & Activity Trail</span>
        </h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchComments}
            title="Refresh comments"
            className="text-[11px] font-semibold text-slate-500 hover:text-indigo-600 p-1 rounded-md hover:bg-slate-100 transition cursor-pointer flex items-center gap-1"
          >
            <IconClock className="w-3 h-3" />
            <span>Refresh</span>
          </button>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 border border-slate-200">
            {comments.length}
          </span>
        </div>
      </div>

      {/* Comment list */}
      {loading ? (
        <div className="py-4 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
          <IconClock className="w-4 h-4 animate-spin text-indigo-500" />
          <span>Loading discussion thread…</span>
        </div>
      ) : comments.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 border border-slate-100 p-6 text-xs text-slate-400 text-center">
          No comments yet. Start the conversation with your team.
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => {
            const authorName = comment.user?.name || 'Team member';
            const authorRole = roleName(comment.user?.role);

            return (
              <article key={comment.id} className="flex gap-3 items-start">
                {/* Avatar */}
                <div
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-tr ${getAvatarGradient(
                    authorName
                  )} text-white text-xs font-bold shadow-2xs mt-0.5`}
                >
                  {initials(authorName)}
                </div>

                {/* Comment bubble */}
                <div className="min-w-0 flex-1 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-subtle">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <strong className="text-xs font-bold text-slate-900">{authorName}</strong>
                    {authorRole && (
                      <span className="rounded-md bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                        {authorRole}
                      </span>
                    )}
                    <div className="ml-auto flex items-center gap-2">
                      <time className="text-[10px] text-slate-400 font-medium">
                        {comment.created_at
                          ? new Date(comment.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                              month: 'short',
                              day: 'numeric',
                            })
                          : 'Just now'}
                      </time>
                      {((['ADMIN', 'PROJECT_MANAGER'].includes(typeof user?.role === 'string' ? user.role : (user?.role?.value || ''))) || (user && (user.id === comment.user_id || user.id === comment.user?.id))) && (
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(comment.id)}
                          disabled={deletingId === comment.id}
                          title="Delete comment"
                          aria-label="Delete comment"
                          className="text-slate-400 hover:text-rose-600 transition-colors p-0.5 rounded cursor-pointer disabled:opacity-50"
                        >
                          <IconTrash className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Comment markdown text */}
                  <div className="prose prose-sm max-w-none break-words text-xs text-slate-700 leading-relaxed font-normal">
                    <ReactMarkdown>{comment.body || ''}</ReactMarkdown>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
          {error}
        </p>
      )}

      {/* New comment input */}
      <form onSubmit={submit} className="flex items-start gap-3 pt-2">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-2xs">
          {initials(user?.name)}
        </div>
        <div className="min-w-0 flex-1">
          <textarea
            aria-label="Add a comment"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={3}
            maxLength={10000}
            placeholder="Add an engineering note or reply… (Markdown is supported)"
            className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 bg-white transition leading-relaxed"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[10px] text-slate-400">Markdown enabled (**bold**, `code`)</span>
            <button
              disabled={sending || !body.trim()}
              className="rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50 transition cursor-pointer shadow-xs shadow-indigo-600/20"
            >
              {sending ? 'Posting…' : 'Post Comment'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
