import React, { useEffect, useRef, useState } from 'react';
import { api, API_BASE_URL } from '../../services/api';
import { appCache } from '../../services/cache';
import { IconPaperclip, IconTrash, IconClose, IconDownload, IconClock } from '../common/Icons';

const formatSize = (bytes = 0) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

const getFileUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('https://res.cloudinary.com')) return path;

  if (path.includes('/storage/')) {
    const rel = path.substring(path.indexOf('/storage/'));
    return `${API_BASE_URL}${rel}`;
  }
  return path;
};

const isImageFile = (file) => {
  if (file.mime_type && file.mime_type.startsWith('image/')) return true;
  return /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(file.name || file.path || '');
};

export default function AttachmentUpload({ issueId }) {
  const inputRef = useRef(null);
  const cacheKey = `attachments_${issueId}`;
  const cachedFiles = issueId ? appCache.get(cacheKey) : null;
  const hasCachedFiles = Array.isArray(cachedFiles);
  const [files, setFiles] = useState(() => (hasCachedFiles ? cachedFiles : []));
  const [loading, setLoading] = useState(!hasCachedFiles);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState([]);
  const [error, setError] = useState('');
  const [previewFile, setPreviewFile] = useState(null);

  useEffect(() => {
    let active = true;
    const cached = appCache.get(cacheKey);
    if (Array.isArray(cached)) {
      setFiles(cached);
      setLoading(false);
    } else {
      setFiles([]);
      setLoading(true);
    }
    api(`/issues/${issueId}/attachments`)
      .then((result) => {
        if (!active) return;
        const nextFiles = result.data || [];
        setFiles(nextFiles);
        appCache.set(cacheKey, nextFiles);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [issueId]);

  const updateFiles = (updater) => setFiles((current) => {
    const next = typeof updater === 'function' ? updater(current) : updater;
    appCache.set(cacheKey, next);
    return next;
  });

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
      updateFiles((current) => [result.data, ...current]);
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
      updateFiles((current) => current.filter((item) => item.id !== file.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setRemoving((current) => current.filter((id) => id !== file.id));
    }
  }

  return (
    <section className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between pb-1 border-b border-slate-100">
        <h3 className="text-xs font-bold tracking-[.1em] text-slate-500 uppercase flex items-center gap-1.5">
          <IconPaperclip className="w-3.5 h-3.5 text-indigo-500" />
          <span>Attachments & Screenshots</span>
          <span className="rounded-full bg-slate-100 px-2 py-0.2 text-[11px] font-bold text-slate-700 border border-slate-200">
            {files.length}
          </span>
        </h3>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/30 shadow-xs transition disabled:opacity-50 cursor-pointer"
        >
          <IconPaperclip className="w-3.5 h-3.5" />
          <span>{uploading ? 'Uploading…' : '+ Attach File'}</span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.gif,.webp,.pdf,.txt,.log,.zip"
          onChange={upload}
          className="hidden"
        />
      </div>

      <p className="text-[11px] text-slate-400">Screenshots, error traces, or diagnostic dumps · max 10 MB</p>

      {loading ? (
        <div className="py-4 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
          <IconClock className="w-4 h-4 animate-spin text-indigo-500" />
          <span>Loading attachments…</span>
        </div>
      ) : files.length === 0 ? (
        <div
          onClick={() => inputRef.current?.click()}
          className="p-5 border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-2xl text-center bg-slate-50/50 hover:bg-indigo-50/20 transition cursor-pointer"
        >
          <IconPaperclip className="w-6 h-6 mx-auto text-slate-400 mb-1.5 stroke-1" />
          <p className="text-xs font-bold text-slate-700">No attachments uploaded yet</p>
          <p className="text-[11px] text-indigo-600 font-semibold mt-0.5">Click to browse or drop files here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {files.map((file) => {
            const isImg = isImageFile(file);
            const url = getFileUrl(file.path);

            return (
              <div
                key={file.id}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-200/90 bg-white hover:border-indigo-200 shadow-subtle transition group"
              >
                {/* Thumbnail */}
                {isImg ? (
                  <button
                    type="button"
                    onClick={() => setPreviewFile(file)}
                    className="shrink-0 relative overflow-hidden rounded-lg border border-slate-200 h-11 w-11 bg-slate-100 hover:opacity-90 transition cursor-pointer"
                    title="Click to view image"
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
                  <div className="shrink-0 h-11 w-11 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-700">
                    DOC
                  </div>
                )}

                {/* File Details */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate" title={file.name}>
                    {file.name}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{formatSize(file.size)}</p>

                  <div className="flex items-center gap-2 mt-1">
                    {isImg ? (
                      <button
                        type="button"
                        onClick={() => setPreviewFile(file)}
                        className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        Preview Image
                      </button>
                    ) : (
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <IconDownload className="w-3 h-3" />
                        <span>Download</span>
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
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition disabled:opacity-50 cursor-pointer"
                >
                  <IconTrash className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {error && <p role="alert" className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">{error}</p>}

      {/* Lightbox Modal */}
      {previewFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4 animate-fade-in"
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-white rounded-2xl p-4 shadow-elevated flex flex-col items-center border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900 truncate max-w-md">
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
                  className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-bold mr-2"
                >
                  <IconDownload className="w-3.5 h-3.5" />
                  <span>Download Original</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  className="h-8 w-8 grid place-items-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                >
                  <IconClose className="w-4 h-4" />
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
