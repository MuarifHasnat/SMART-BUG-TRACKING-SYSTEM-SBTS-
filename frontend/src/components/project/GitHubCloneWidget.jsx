import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  IconCheck,
  IconEdit,
  IconClose,
} from '../common/Icons';

export default function GitHubCloneWidget() {
  const { activeProject, refreshProjects } = useProject();
  const { user } = useAuth();

  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [saving, setSaving] = useState(false);

  if (!activeProject) return null;

  const role = typeof user?.role === 'string' ? user.role : user?.role?.value;
  const canManage = ['PROJECT_MANAGER', 'ADMIN'].includes(role);
  const repoUrl = activeProject.repository_url || '';

  // Extract repo short name (e.g. wasi3399/PocketNote_v2 -> PocketNote_v2)
  const getShortName = (url) => {
    if (!url) return '';
    try {
      const cleaned = url.replace(/\.git$/, '').replace(/\/$/, '');
      const parts = cleaned.split('/');
      return parts.slice(-2).join('/');
    } catch {
      return url;
    }
  };

  const handleCopyClone = (e) => {
    e.stopPropagation();
    if (!repoUrl) return;
    const cloneCommand = `git clone ${repoUrl}`;
    navigator.clipboard.writeText(cloneCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSaveUrl = async (e) => {
    e.preventDefault();
    if (!activeProject?.id) return;
    setSaving(true);
    try {
      await api(`/projects/${activeProject.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          repository_url: urlInput.trim() || null,
        }),
      });
      if (refreshProjects) await refreshProjects();
      setIsEditing(false);
    } catch (err) {
      alert(`Could not save GitHub URL: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="inline-flex items-center gap-2">
      {repoUrl ? (
        <div className="inline-flex items-center gap-1.5 p-1 pl-2.5 pr-1.5 bg-slate-900 text-white rounded-xl shadow-xs text-xs font-mono border border-slate-800 transition hover:border-slate-700">
          {/* GitHub Octocat Icon */}
          <svg className="w-4 h-4 fill-current shrink-0 text-slate-200" viewBox="0 0 24 24">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>

          {/* Repo Link */}
          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={`Open ${repoUrl} in GitHub`}
            className="font-sans font-semibold text-slate-100 hover:text-indigo-300 transition truncate max-w-[150px] sm:max-w-[200px]"
          >
            {getShortName(repoUrl)}
          </a>

          {/* Clone Command Copy Button */}
          <button
            type="button"
            onClick={handleCopyClone}
            className={`px-2 py-1 rounded-lg text-[10px] font-sans font-bold flex items-center gap-1 transition cursor-pointer ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title="Copy git clone command to clipboard"
          >
            {copied ? (
              <>
                <IconCheck className="w-3 h-3 text-white" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <span className="text-slate-400">git clone</span>
                <svg className="w-3 h-3 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </>
            )}
          </button>

          {/* Manager Edit Button */}
          {canManage && (
            <button
              type="button"
              onClick={() => {
                setUrlInput(repoUrl);
                setIsEditing(true);
              }}
              className="p-1 hover:text-indigo-400 text-slate-400 rounded transition cursor-pointer"
              title="Edit repository link"
            >
              <IconEdit className="w-3 h-3" />
            </button>
          )}
        </div>
      ) : canManage ? (
        <button
          type="button"
          onClick={() => {
            setUrlInput('');
            setIsEditing(true);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 transition cursor-pointer"
          title="Connect GitHub repository so developers and testers can clone the project"
        >
          <svg className="w-3.5 h-3.5 fill-current text-slate-800" viewBox="0 0 24 24">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
          <span>+ Add GitHub Link</span>
        </button>
      ) : null}

      {/* Edit / Add Modal Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
          <div
            className="bg-white rounded-2xl shadow-elevated border border-slate-200/90 w-full max-w-md p-6 relative animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
            >
              <IconClose className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {repoUrl ? 'Update GitHub Repository' : 'Connect GitHub Repository'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {activeProject.name} ({activeProject.key})
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveUrl} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  GitHub Repository Clone URL
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://github.com/organization/repository.git"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white font-mono transition"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Testers and developers will 1-click copy <code>git clone [URL]</code> from the workspace header.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving…' : 'Save Repository Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

