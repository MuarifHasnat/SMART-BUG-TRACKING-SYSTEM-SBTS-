import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { api } from '../../services/api';
import { useWebSocket } from '../../context/WebSocketContext';
import { useAuth } from '../../context/AuthContext';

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

// নামের প্রথম অক্ষর দিয়ে সহজ ও সুন্দর অবতার কালার নির্ধারণ
const getAvatarColor = (name = '') => {
  const colors = [
    'bg-indigo-100 text-indigo-700 border-indigo-200',
    'bg-blue-100 text-blue-700 border-blue-200',
    'bg-purple-100 text-purple-700 border-purple-200',
    'bg-emerald-100 text-emerald-700 border-emerald-200',
    'bg-amber-100 text-amber-700 border-amber-200',
  ];
  const charCode = (name || '').charCodeAt(0) || 0;
  return colors[charCode % colors.length];
};

export default function CommentStream({ issueId }) {
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const echo = useWebSocket();
  const { user } = useAuth();

  // ব্যাকএন্ড থেকে কমেন্ট লোড করা
  useEffect(() => {
    let active = true;
    setLoading(true);
    api(`/issues/${issueId}/comments`)
      .then((result) => {
        if (active) setComments(result.data || []);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [issueId]);

  // রিয়েল-টাইম WebSocket লিসেনার (নতুন কমেন্ট এলে সাথে সাথে যোগ হবে)
  useEffect(() => {
    if (!echo || !issueId) return undefined;
    const channel = echo.private(`issue.${issueId}`);
    const receive = ({ comment }) =>
      setComments((current) =>
        current.some((item) => item.id === comment.id) ? current : [...current, comment]
      );
    channel.listen('.comment.created', receive);
    return () => {
      channel.stopListening('.comment.created', receive);
      echo.leave(`private-issue.${issueId}`);
    };
  }, [echo, issueId]);

  // নতুন কমেন্ট সাবমিট করা
  async function submit(event) {
    event.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    setError('');
    try {
      const result = await api(`/issues/${issueId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ body: body.trim() }),
      });
      setComments((current) =>
        current.some((item) => item.id === result.data.id) ? current : [...current, result.data]
      );
      setBody('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="space-y-4">
      {/* হেডার ও কমেন্ট কাউন্টার */}
      <div className="flex items-center justify-between pb-1 border-b border-slate-100">
        <h3 className="text-xs font-bold tracking-[.12em] text-slate-500 uppercase">
          💬 Activity & Discussion
        </h3>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 border border-slate-200">
          {comments.length}
        </span>
      </div>

      {/* কমেন্ট তালিকা */}
      {loading ? (
        <p className="text-xs text-slate-400 py-2">Loading discussion thread…</p>
      ) : comments.length === 0 ? (
        <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 text-xs text-slate-500 text-center">
          No comments yet. Start the conversation with your team.
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => {
            const authorName = comment.user?.name || 'Team member';
            const authorRole = roleName(comment.user?.role);
            const avatarColor = getAvatarColor(authorName);

            return (
              <article key={comment.id} className="flex gap-3 items-start">
                {/* ইউজার অবতার */}
                <div
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border text-xs font-bold ${avatarColor}`}
                >
                  {initials(authorName)}
                </div>

                {/* কমেন্ট বাবল */}
                <div className="min-w-0 flex-1 rounded-2xl border border-slate-200/90 bg-slate-50/70 px-4 py-3 shadow-xs">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <strong className="text-xs font-bold text-slate-800">{authorName}</strong>
                    {authorRole && (
                      <span className="rounded-md bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        {authorRole}
                      </span>
                    )}
                    <time className="ml-auto text-[10px] text-slate-400">
                      {comment.created_at
                        ? new Date(comment.created_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            month: 'short',
                            day: 'numeric',
                          })
                        : 'Just now'}
                    </time>
                  </div>

                  {/* কমেন্ট টেক্সট (Markdown সাপোর্টেড) */}
                  <div className="prose prose-sm max-w-none break-words text-xs text-slate-700 leading-relaxed">
                    <ReactMarkdown>{comment.body || ''}</ReactMarkdown>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {error && <p role="alert" className="text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-200">{error}</p>}

      {/* কমেন্ট করার ফর্ম */}
      <form onSubmit={submit} className="flex items-start gap-3 pt-2">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold">
          {initials(user?.name)}
        </div>
        <div className="min-w-0 flex-1">
          <textarea
            aria-label="Add a comment"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={3}
            maxLength={10000}
            placeholder="Add a comment… (Markdown is supported like **bold**, `code`)"
            className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 bg-white"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[10px] text-slate-400">💡 Press Comment to send</span>
            <button
              disabled={sending || !body.trim()}
              className="rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition cursor-pointer"
            >
              {sending ? 'Posting…' : 'Comment'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
