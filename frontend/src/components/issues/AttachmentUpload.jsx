import React, { useEffect, useRef, useState } from 'react';
import { api } from '../../services/api';

const formatSize = (bytes = 0) => bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default function AttachmentUpload({ issueId }) {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api(`/issues/${issueId}/attachments`).then((result) => active && setFiles(result.data || []))
      .catch((err) => active && setError(err.message)).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [issueId]);

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setError('Choose a file smaller than 10 MB.'); return; }
    setUploading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const result = await api(`/issues/${issueId}/attachments`, { method: 'POST', body: form });
      setFiles((current) => [result.data, ...current]);
    } catch (err) { setError(err.message); }
    finally { setUploading(false); }
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between"><h3 className="text-xs font-bold tracking-[.12em] text-slate-500">ATTACHMENTS <span className="ml-1 rounded-full bg-slate-100 px-2 py-1 tracking-normal">{files.length}</span></h3><button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-700 disabled:opacity-50">{uploading ? 'Uploading…' : '+ Add file'}</button><input ref={inputRef} type="file" accept=".png,.jpg,.jpeg,.gif,.webp,.pdf,.txt,.log,.zip" onChange={upload} className="hidden" /></div>
      <p className="text-[11px] text-slate-400">Images, PDF, text, logs or ZIP · max 10 MB</p>
      {loading ? <p className="text-sm text-slate-400">Loading attachments…</p> : files.length === 0 ? <p className="text-sm text-slate-400">No attachments added.</p> : <div className="flex flex-wrap gap-2">{files.map((file) => <a key={file.id} href={file.path} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50"><span aria-hidden="true">📎</span><span className="max-w-52 truncate">{file.name}</span><span className="text-slate-400">{formatSize(file.size)}</span></a>)}</div>}
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </section>
  );
}
