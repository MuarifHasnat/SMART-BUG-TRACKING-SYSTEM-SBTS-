import React, { useEffect, useRef, useState } from 'react';
import { api } from '../../services/api';

const formatSize = (bytes = 0) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

// ইউআরএল ঠিক করার হেল্পার
const getFileUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('https://res.cloudinary.com')) return path;

  if (path.includes('/storage/')) {
    const rel = path.substring(path.indexOf('/storage/'));
    return `http://127.0.0.1:8000${rel}`;
  }
  return path;
};

const isImageFile = (file) => {
  if (file.mime_type && file.mime_type.startsWith('image/')) return true;
  return /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(file.name || file.path || '');
};

export default function AttachmentUpload({ issueId }) {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState([]);
  const [error, setError] = useState('');
  const [previewFile, setPreviewFile] = useState(null);

  useEffect(() => {
    let active = true;
    api(`/issues/${issueId}/attachments`)
      .then((result) => active && setFiles(result.data || []))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [issueId]);

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError('Choose a file smaller than 10 MB.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const result = await api(`/issues/${issueId}/attachments`, { method: 'POST', body: form });
      setFiles((current) => [result.data, ...current]);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function remove(file) {
    if (!window.confirm(`Remove attachment "${file.name}"?`)) return;
    setRemoving((current) => [...current, file.id]);
    setError('');
    try {
      await api(`/issues/${issueId}/attachments/${file.id}`, { method: 'DELETE' });
      setFiles((current) => current.filter((item) => item.id !== file.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setRemoving((current) => current.filter((id) => id !== file.id));
    }
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold tracking-[.12em] text-slate-500">
          ATTACHMENTS{' '}
          <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs tracking-normal font-semibold text-slate-700">
            {files.length}
          </span>
        </h3>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 hover:bg-blue-50/50 shadow-xs transition disabled:opacity-50 cursor-pointer"
        >
          <span>📎</span>
          {uploading ? 'Uploading…' : '+ Add File'}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.gif,.webp,.pdf,.txt,.log,.zip"
          onChange={upload}
          className="hidden"
        />
      </div>

      <p className="text-[11px] text-slate-400">Screenshots, PDF, text logs, or ZIP · max 10 MB</p>

      {loading ? (
        <p className="text-xs text-slate-400">Loading attachments…</p>
      ) : files.length === 0 ? (
        <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl text-center bg-slate-50/50">
          <p className="text-xs text-slate-500">No attachments uploaded yet.</p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-xs text-blue-600 font-semibold hover:underline mt-1 cursor-pointer"
          >
            Click here to attach a screenshot or log file
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {files.map((file) => {
            const isImg = isImageFile(file);
            const url = getFileUrl(file.path);

            return (
              <div
                key={file.id}
                className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 shadow-xs transition group"
              >
                {/* Thumbnail / Icon */}
                {isImg ? (
                  <button
                    type="button"
                    onClick={() => setPreviewFile(file)}
                    className="shrink-0 relative overflow-hidden rounded-lg border border-slate-200 h-12 w-12 bg-slate-100 hover:opacity-90 transition cursor-pointer"
                    title="Click to view full image"
                  >
                    <img
                      src={url}
                      alt={file.name}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        if (file.path && file.path.includes('/storage/')) {
                          const rel = file.path.substring(file.path.indexOf('/storage/'));
                          if (!e.target.src.endsWith(rel)) {
                            e.target.src = rel;
                            return;
                          }
                        }
                        e.target.style.display = 'none';
                      }}
                    />
                  </button>
                ) : (
                  <div className="shrink-0 h-12 w-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-lg">
                    📄
                  </div>
                )}

                {/* File Details */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate" title={file.name}>
                    {file.name}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{formatSize(file.size)}</p>

                  <div className="flex items-center gap-2 mt-1">
                    {isImg ? (
                      <button
                        type="button"
                        onClick={() => setPreviewFile(file)}
                        className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        👁️ View Image
                      </button>
                    ) : (
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        📥 Open / Download
                      </a>
                    )}
                  </div>
                </div>

                {/* Delete Button */}
                <button
                  type="button"
                  onClick={() => remove(file)}
                  disabled={removing.includes(file.id)}
                  title="Remove attachment"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition disabled:opacity-50 cursor-pointer"
                >
                  {removing.includes(file.id) ? '…' : '🗑️'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}

      {/* Lightbox Image Preview Modal */}
      {previewFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4"
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-white rounded-2xl p-4 shadow-2xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-800 truncate max-w-md">
                  {previewFile.name}
                </span>
                <span className="text-[11px] text-slate-400">
                  ({formatSize(previewFile.size)})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={getFileUrl(previewFile.path)}
                  target="_blank"
                  rel="noreferrer"
                  download={previewFile.name}
                  className="text-xs text-blue-600 hover:underline font-semibold mr-2"
                >
                  Download Original ↗
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  className="h-8 w-8 grid place-items-center rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="overflow-auto max-h-[75vh] w-full flex items-center justify-center bg-slate-50 rounded-xl p-2">
              <img
                src={getFileUrl(previewFile.path)}
                alt={previewFile.name}
                onError={(e) => {
                  if (previewFile.path && previewFile.path.includes('/storage/')) {
                    const rel = previewFile.path.substring(previewFile.path.indexOf('/storage/'));
                    if (!e.target.src.endsWith(rel)) {
                      e.target.src = rel;
                    }
                  }
                }}
                className="max-h-[72vh] max-w-full rounded-lg object-contain shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
