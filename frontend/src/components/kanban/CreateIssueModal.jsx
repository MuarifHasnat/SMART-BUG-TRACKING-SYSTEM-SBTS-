import React, { useEffect, useState } from 'react';
import { DuplicateIssueAlert } from '../ai/DuplicateIssueAlert';
import { IconClose, IconPaperclip, IconBug } from '../common/Icons';

export const CreateIssueModal = ({ isOpen, onClose, onCreate, projectId, assignees = [], canAssign = false }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    story_points: 1,
    assignee_id: '',
  });
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !canAssign) return;
    setFormData((current) => ({
      ...current,
      assignee_id: assignees.length === 1 ? String(assignees[0].id) : '',
    }));
  }, [isOpen, canAssign, assignees]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    if (selected.type.startsWith('image/')) {
      setFilePreview({
        name: selected.name,
        size: Math.round(selected.size / 1024) + ' KB',
        url: URL.createObjectURL(selected),
        isImage: true,
      });
    } else {
      setFilePreview({
        name: selected.name,
        size: Math.round(selected.size / 1024) + ' KB',
        isImage: false,
      });
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setFilePreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    setSubmitting(true);
    await onCreate({
      ...formData,
      project_id: projectId,
      file,
    });
    setSubmitting(false);
    setFormData({
      title: '',
      description: '',
      priority: 'MEDIUM',
      story_points: 1,
      assignee_id: '',
    });
    setFile(null);
    setFilePreview(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-fade-in"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-elevated w-full max-w-lg p-6 border border-slate-200/90 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <IconBug className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Create New Issue</h2>
              <p className="text-[11px] text-slate-400">Add a defect, bug, or engineering task to the sprint</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Issue Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Supabase WebSocket session drops on token refresh"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
            />
            {/* AI Duplicate Bug Detection Alert */}
            <div className="mt-2">
              <DuplicateIssueAlert title={formData.title} projectId={projectId || 1} />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Description & Steps to Reproduce
            </label>
            <textarea
              rows="3"
              placeholder="Provide context, expected vs actual outcome, and system logs..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition leading-relaxed"
            />
          </div>

          {/* Priority Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Priority Level
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'LOW', label: 'Low', dot: 'bg-slate-400', active: 'bg-slate-100 text-slate-800 border-slate-300 ring-2 ring-slate-200' },
                { id: 'MEDIUM', label: 'Medium', dot: 'bg-indigo-500', active: 'bg-indigo-50 text-indigo-800 border-indigo-300 ring-2 ring-indigo-200' },
                { id: 'HIGH', label: 'High', dot: 'bg-amber-500', active: 'bg-amber-50 text-amber-800 border-amber-300 ring-2 ring-amber-200' },
                { id: 'CRITICAL', label: 'Critical', dot: 'bg-rose-500', active: 'bg-rose-50 text-rose-800 border-rose-300 ring-2 ring-rose-200' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, priority: item.id })}
                  className={`py-2 px-2 text-xs font-bold rounded-xl border text-center transition cursor-pointer flex items-center justify-center gap-1.5 ${
                    formData.priority === item.id
                      ? item.active
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {canAssign && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Assigned Developer</label>
              <select
                value={formData.assignee_id}
                onChange={(e) => setFormData({ ...formData, assignee_id: e.target.value })}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
              >
                <option value="">Unassigned</option>
                {assignees.map((developer) => (
                  <option key={developer.id} value={developer.id}>{developer.name}</option>
                ))}
              </select>
              {assignees.length === 0 && <p className="mt-1 text-[11px] text-slate-400">No developers are assigned to this project.</p>}
            </div>
          )}

          {/* Story Points */}
          <div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Story Points (Estimate)
              </label>
              <input
                type="number"
                min="1"
                max="21"
                value={formData.story_points}
                onChange={(e) => setFormData({ ...formData, story_points: Number(e.target.value) || 1 })}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
              />
            </div>
          </div>

          {/* Attachment upload */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <IconPaperclip className="w-3.5 h-3.5 text-slate-400" />
              <span>Attach File / Screenshot (Optional)</span>
            </label>

            {!filePreview ? (
              <label className="flex items-center justify-center gap-2 p-3 border-2 border-dashed border-slate-200 rounded-xl hover:border-indigo-400 bg-slate-50 hover:bg-indigo-50/20 cursor-pointer transition">
                <span className="text-xs font-semibold text-slate-600">
                  Click or drag file to attach (Max 10 MB)
                </span>
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.gif,.webp,.pdf,.txt,.log,.zip"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="flex items-center gap-3 p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                {filePreview.isImage ? (
                  <img
                    src={filePreview.url}
                    alt="Preview"
                    className="h-10 w-10 object-cover rounded-lg border border-slate-200"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-500">
                    FILE
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{filePreview.name}</p>
                  <p className="text-[10px] text-slate-400">{filePreview.size}</p>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="text-rose-600 hover:text-rose-700 text-xs font-bold px-2 py-1 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-2.5 mt-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-xl shadow-card shadow-indigo-600/20 transition cursor-pointer"
            >
              {submitting ? 'Creating Issue…' : 'Create Issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
