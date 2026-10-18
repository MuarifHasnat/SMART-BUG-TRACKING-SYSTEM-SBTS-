import React, { useState } from 'react';

export const CreateIssueModal = ({ isOpen, onClose, onCreate }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    assignee: 'Muarif Hasnat',
  });
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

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
    await onCreate({ ...formData, file });
    setSubmitting(false);
    setFormData({ title: '', description: '', priority: 'MEDIUM', assignee: 'Muarif Hasnat' });
    setFile(null);
    setFilePreview(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 border border-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h2 className="text-lg font-bold text-slate-800">Create New Issue / Bug</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-sm font-semibold p-1 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Login session expires unexpectedly"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows="3"
              placeholder="Describe the bug behavior and steps to reproduce..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* প্রায়োরিটি বাটন সিলেকশন (খুব সহজ স্টেট হ্যান্ডলিং) */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Priority</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'LOW', label: 'Low', icon: '⚪', active: 'bg-slate-100 text-slate-800 border-slate-300 ring-2 ring-slate-200' },
                  { id: 'MEDIUM', label: 'Medium', icon: '🔵', active: 'bg-blue-50 text-blue-800 border-blue-400 ring-2 ring-blue-200' },
                  { id: 'HIGH', label: 'High', icon: '🟠', active: 'bg-amber-50 text-amber-800 border-amber-400 ring-2 ring-amber-200' },
                  { id: 'CRITICAL', label: 'Critical', icon: '🔴', active: 'bg-rose-50 text-rose-800 border-rose-400 ring-2 ring-rose-200' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, priority: item.id })}
                    className={`py-2 px-2 text-xs font-semibold rounded-xl border text-center transition cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1 ${
                      formData.priority === item.id
                        ? item.active
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Assignee</label>
              <input
                type="text"
                placeholder="Developer name (e.g. Muarif Hasnat)"
                value={formData.assignee}
                onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* সরাসরি বাগ তৈরির সময় ফাইল বা স্ক্রিনশট আপলোড করার ফিল্ড */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              📎 Attach Screenshot or File (Optional)
            </label>

            {!filePreview ? (
              <label className="flex items-center justify-center gap-2 p-3 border-2 border-dashed border-slate-200 rounded-xl hover:border-blue-400 bg-slate-50 hover:bg-blue-50/40 cursor-pointer transition">
                <span className="text-sm">📷</span>
                <span className="text-xs font-medium text-slate-600">
                  Click to select screenshot or file (Max 10 MB)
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
                    className="h-12 w-12 object-cover rounded-lg border border-slate-200"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-lg">
                    📄
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">{filePreview.name}</p>
                  <p className="text-[10px] text-slate-400">{filePreview.size}</p>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  title="Remove selected file"
                  className="text-red-500 hover:text-red-700 text-xs font-bold px-2 py-1 rounded-md hover:bg-red-50 transition cursor-pointer"
                >
                  ✕ Remove
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 mt-4 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl shadow-sm transition-all cursor-pointer"
            >
              {submitting ? 'Creating Issue…' : 'Create Issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};