import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProject } from '../context/ProjectContext';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import UserManagementTable from '../components/admin/UserManagementTable';
import {
  IconPlus,
  IconTeam,
  IconUser,
  IconShield,
  IconCheck,
  IconClose,
  IconClock,
  IconSearch,
  IconTrash,
  IconChevronRight,
} from '../components/common/Icons';
import { api } from '../services/api';
import { appCache } from '../services/cache';
import UserAvatar from '../components/common/UserAvatar';

const getAvatarGradient = (name = '') => {
  const gradients = [
    'from-indigo-500 to-purple-600',
    'from-blue-500 to-cyan-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
    'from-violet-500 to-fuchsia-600',
  ];
  const charCode = (name || '').charCodeAt(0) || 0;
  return gradients[charCode % gradients.length];
};

const ROLE_BADGE = {
  DEVELOPER: { label: 'Developer', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  QA_TESTER: { label: 'QA Tester', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  PROJECT_MANAGER: { label: 'Project Manager', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  ADMIN: { label: 'Admin', color: 'bg-slate-900 text-white border-slate-800' },
};

const getPersistedConnected = (projectId) => {
  if (!projectId) return [];
  const mem = appCache.get(`connected_team_${projectId}`);
  if (Array.isArray(mem) && mem.length > 0) return mem;
  try {
    const raw = localStorage.getItem(`sbts_connected_team_${projectId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        appCache.set(`connected_team_${projectId}`, parsed);
        return parsed;
      }
    }
  } catch {}
  return [];
};

const setPersistedConnected = (projectId, list) => {
  if (!projectId || !Array.isArray(list)) return;
  appCache.set(`connected_team_${projectId}`, list);
  try {
    localStorage.setItem(`sbts_connected_team_${projectId}`, JSON.stringify(list));
  } catch {}
};

const getPersistedTeam = (projectId) => {
  if (!projectId) return null;
  const mem = appCache.get(`team_${projectId}`);
  if (mem) return mem;
  try {
    const raw = localStorage.getItem(`sbts_team_${projectId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed) {
        appCache.set(`team_${projectId}`, parsed);
        return parsed;
      }
    }
  } catch {}
  return null;
};

const setPersistedTeam = (projectId, data) => {
  if (!projectId || !data) return;
  appCache.set(`team_${projectId}`, data, 60000);
  try {
    localStorage.setItem(`sbts_team_${projectId}`, JSON.stringify(data));
  } catch {}
};

function RepoBanner({ repositoryUrl, projectId, canManage, onUpdated }) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [urlInput, setUrlInput] = useState(repositoryUrl || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setUrlInput(repositoryUrl || '');
  }, [repositoryUrl]);

  const handleCopy = () => {
    if (!repositoryUrl) return;
    navigator.clipboard.writeText(`git clone ${repositoryUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!projectId) return;
    setSaving(true);
    try {
      await api(`/projects/${projectId}`, {
        method: 'PATCH',
        body: JSON.stringify({ repository_url: urlInput.trim() || null }),
      });
      setIsEditing(false);
      onUpdated?.();
    } catch (err) {
      alert(`Could not save GitHub repository URL: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (!repositoryUrl && !canManage) return null;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 text-white p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-card">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 text-slate-200">
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md">
              Project Repository
            </span>
            <span className="text-xs text-slate-400">Clone to test & develop features</span>
          </div>
          {repositoryUrl ? (
            <p className="mt-1 font-mono text-xs sm:text-sm font-semibold text-slate-100 truncate">
              {repositoryUrl}
            </p>
          ) : (
            <p className="mt-1 text-xs text-slate-400 italic">
              No GitHub repository connected yet. Connect one so testers and developers can clone.
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {repositoryUrl ? (
          <>
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition cursor-pointer shadow-xs ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
            >
              {copied ? '✓ Copied git clone!' : 'Copy git clone command'}
            </button>
            <a
              href={repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            >
              <span>Open GitHub</span>
              <span>↗</span>
            </a>
            {canManage && (
              <button
                type="button"
                onClick={() => {
                  setUrlInput(repositoryUrl);
                  setIsEditing(true);
                }}
                className="px-2.5 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition cursor-pointer"
                title="Edit repository URL"
              >
                Edit
              </button>
            )}
          </>
        ) : (
          canManage && (
            <button
              type="button"
              onClick={() => {
                setUrlInput('');
                setIsEditing(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition cursor-pointer shadow-xs"
            >
              <span>+ Connect GitHub Repository</span>
            </button>
          )
        )}
      </div>

      {/* Inline Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in text-slate-900">
          <div
            className="bg-white rounded-2xl shadow-elevated border border-slate-200/90 w-full max-w-md p-6 relative animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                {repositoryUrl ? 'Update GitHub Repository' : 'Connect GitHub Repository'}
              </h3>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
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
                  {saving ? 'Saving…' : 'Save Repository'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TeamPage() {
  const { user } = useAuth();
  const { activeProjectId, activeProject, projects, setActiveProjectId, refreshProjects } = useProject();
  const cachedConnected = getPersistedConnected(activeProjectId);
  const [connectedTeam, setConnectedTeam] = useState(() => cachedConnected);
  const [teamLoading, setTeamLoading] = useState(() => Boolean(activeProjectId && cachedConnected.length === 0));
  const role = typeof user?.role === 'string' ? user.role : user?.role?.value;
  const isTester = role === 'QA_TESTER';

  useEffect(() => {
    if (!isTester || !activeProjectId) {
      return;
    }
    let active = true;
    const cached = getPersistedConnected(activeProjectId);
    if (cached.length > 0) {
      setConnectedTeam(cached);
      setTeamLoading(false);
    } else {
      setTeamLoading(true);
    }

    const loadConnectedTeam = () => api(`/projects/${activeProjectId}/connected-team`)
      .then((result) => {
        if (active) {
          const list = result.data || [];
          setConnectedTeam(list);
          setPersistedConnected(activeProjectId, list);
          setTeamLoading(false);
        }
      })
      .catch(() => { if (active) setTeamLoading(false); });
    loadConnectedTeam();
    const timer = window.setInterval(loadConnectedTeam, 30_000);
    return () => { active = false; window.clearInterval(timer); };
  }, [isTester, activeProjectId]);

  const cachedTeam = getPersistedTeam(activeProjectId);
  const [assignedMembers, setAssignedMembers] = useState(() => cachedTeam?.members || []);
  const [availableUsers, setAvailableUsers] = useState(() => cachedTeam?.available_users || []);
  const [loading, setLoading] = useState(!cachedTeam);
  const [assigningId, setAssigningId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [notification, setNotification] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showGlobalDirectory, setShowGlobalDirectory] = useState(false);

  // New member modal form state
  const [newMemberForm, setNewMemberForm] = useState({
    name: '',
    email: '',
    role: 'DEVELOPER',
    password: 'password123',
  });
  const [creatingMember, setCreatingMember] = useState(false);

  const isAdmin = role === 'ADMIN';
  const canManageTeam = isAdmin || role === 'PROJECT_MANAGER';

  // Load project members and available workspace users (Admin & Manager only)
  const loadProjectTeam = useCallback(async (isBackground = false) => {
    if (!canManageTeam || !activeProjectId) {
      setLoading(false);
      return;
    }
    const currentCached = getPersistedTeam(activeProjectId);
    if (!isBackground && !currentCached) {
      setLoading(true);
    }
    try {
      const res = await api(`/projects/${activeProjectId}/members`);
      const members = res.members || res.data?.members || [];
      const available = res.available_users || res.data?.available_users || [];
      setAssignedMembers(members);
      setAvailableUsers(available);
      setPersistedTeam(activeProjectId, { members, available_users: available });
    } catch (err) {
      console.error('Failed to load project team:', err);
    } finally {
      setLoading(false);
    }
  }, [activeProjectId, canManageTeam]);

  useEffect(() => {
    if (!canManageTeam || !activeProjectId) {
      setLoading(false);
      return;
    }
    const cached = getPersistedTeam(activeProjectId);
    if (cached) {
      setAssignedMembers(cached.members || []);
      setAvailableUsers(cached.available_users || []);
      setLoading(false);
      loadProjectTeam(true);
    } else {
      loadProjectTeam(false);
    }
  }, [activeProjectId, canManageTeam, loadProjectTeam]);

  // Click-to-add developer to project
  const handleAssignDeveloper = async (dev) => {
    try {
      setAssigningId(dev.id);
      const res = await api(`/projects/${activeProjectId}/members`, {
        method: 'POST',
        body: JSON.stringify({
          user_id: dev.id,
          create_starter_tasks: false,
        }),
      });

      // Clear all team and project caches for this project
      appCache.delete(`team_${activeProjectId}`);
      appCache.delete(`project_members_${activeProjectId}`);
      appCache.delete(`connected_team_${activeProjectId}`);
      localStorage.removeItem(`sbts_team_${activeProjectId}`);
      localStorage.removeItem(`sbts_connected_team_${activeProjectId}`);

      // Re-fetch project members immediately from server
      await loadProjectTeam();

      refreshProjects?.();
      setNotification(`✅ ${dev.name} has been assigned to ${activeProject?.name || 'the project'}!`);
      setTimeout(() => setNotification(''), 4000);
    } catch (err) {
      alert(`Could not assign developer: ${err.message}`);
    } finally {
      setAssigningId(null);
    }
  };

  // Remove developer from project
  const handleRemoveMember = async (member) => {
    if (!window.confirm(`Are you sure you want to remove ${member.name} from ${activeProject?.name}?`)) {
      return;
    }
    try {
      setRemovingId(member.id);
      await api(`/projects/${activeProjectId}/members/${member.id}`, {
        method: 'DELETE',
      });

      // Clear all team and project caches for this project
      appCache.delete(`team_${activeProjectId}`);
      appCache.delete(`project_members_${activeProjectId}`);
      appCache.delete(`connected_team_${activeProjectId}`);
      localStorage.removeItem(`sbts_team_${activeProjectId}`);
      localStorage.removeItem(`sbts_connected_team_${activeProjectId}`);

      // Re-fetch project members immediately from server
      await loadProjectTeam();

      refreshProjects?.();
      setNotification(`Removed ${member.name} from ${activeProject?.name}.`);
      setTimeout(() => setNotification(''), 4000);
    } catch (err) {
      alert(`Could not remove member: ${err.message}`);
    } finally {
      setRemovingId(null);
    }
  };

  // Create brand new member and assign to project
  const handleCreateNewMember = async (e) => {
    e.preventDefault();
    if (!newMemberForm.name.trim()) {
      alert('Please enter member name.');
      return;
    }

    const cleanName = newMemberForm.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    const email = newMemberForm.email?.trim() || `${cleanName || 'dev'}_${Math.floor(100 + Math.random() * 900)}@sbts.local`;
    const payloadMember = {
      ...newMemberForm,
      name: newMemberForm.name.trim(),
      email,
    };

    setCreatingMember(true);
    try {
      await api(`/projects/${activeProjectId}/members`, {
        method: 'POST',
        body: JSON.stringify({
          new_members: [payloadMember],
          create_starter_tasks: true,
        }),
      });

      setNewMemberForm({ name: '', email: '', role: 'DEVELOPER', password: 'password123' });
      setIsModalOpen(false);

      // Clear team caches
      appCache.delete(`team_${activeProjectId}`);
      appCache.delete(`project_members_${activeProjectId}`);
      appCache.delete(`connected_team_${activeProjectId}`);
      localStorage.removeItem(`sbts_team_${activeProjectId}`);
      localStorage.removeItem(`sbts_connected_team_${activeProjectId}`);

      await loadProjectTeam();
      refreshProjects?.();
      setNotification(`✅ New member added and assigned to ${activeProject?.name}!`);
      setTimeout(() => setNotification(''), 4000);
    } catch (err) {
      alert(`Failed to create member: ${err.message}`);
    } finally {
      setCreatingMember(false);
    }
  };

  // Filter available developers
  const filteredAvailableUsers = availableUsers.filter((u) => {
    if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = (u.name || '').toLowerCase().includes(q);
      const matchEmail = (u.email || '').toLowerCase().includes(q);
      return matchName || matchEmail;
    }
    return true;
  });

  const devCount = assignedMembers.filter((m) => m.role === 'DEVELOPER').length;
  const qaCount = assignedMembers.filter((m) => m.role === 'QA_TESTER').length;
  const pmCount = assignedMembers.filter((m) => m.role === 'PROJECT_MANAGER').length;

  if (isTester) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-5">
        <WorkspaceHeader title={`${activeProject?.name || 'Assigned Project'} · Team`} subtitle="Project members and connection status" />
        <RepoBanner
          repositoryUrl={activeProject?.repository_url}
          projectId={activeProjectId}
          canManage={canManageTeam}
          onUpdated={refreshProjects}
        />
        {!activeProjectId || !projects.some((project) => Number(project.id) === Number(activeProjectId)) ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No assigned project selected.</div>
        ) : teamLoading && !connectedTeam.length ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 flex flex-col items-center justify-center text-sm text-slate-500 font-medium">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center animate-spin mb-2">
              <IconClock className="w-4 h-4" />
            </div>
            Loading project team members...
          </div>
        ) : connectedTeam.length ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
            <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-slate-100 px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400"><span>Project Member</span><span>Status</span></div>
            {connectedTeam.map((member) => (
              <div key={member.id} className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-slate-50 px-5 py-4 last:border-0">
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar
                    user={member}
                    className="w-10 h-10 rounded-xl text-xs font-bold"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{member.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">ID: {member.id} · {ROLE_BADGE[member.role]?.label || member.role}</p>
                  </div>
                </div>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${member.is_online ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${member.is_online ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                  {member.is_online ? 'Online' : 'Offline'}
                </span>
              </div>
            ))}
          </div>
        ) : <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No project team members found.</div>}
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6 animate-fade-in">
      {/* Workspace Header with Active Project Context */}
      <WorkspaceHeader
        title={`${activeProject?.name || 'Project'} · Team Management`}
        subtitle={`Assign developers, QA testers, and engineers to project sprint lanes (${activeProject?.key || 'PROJ'})`}
        action={
          <div className="flex items-center gap-2">
            {canManageTeam && <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-card shadow-indigo-600/20 transition cursor-pointer"
            >
              <IconPlus className="w-3.5 h-3.5" />
              <span>Onboard New Developer</span>
            </button>}
          </div>
        }
      />

      <RepoBanner
        repositoryUrl={activeProject?.repository_url}
        projectId={activeProjectId}
        canManage={canManageTeam}
        onUpdated={refreshProjects}
      />

      {canManageTeam && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs text-indigo-900">
          <strong>Project-specific team:</strong> Choose a project from the Active Project selector, then add or remove members below. Changes apply only to <strong>{activeProject?.name || 'the selected project'}</strong>.
        </div>
      )}

      {/* Notification Toast */}
      {notification && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between shadow-2xs animate-fade-in">
          <span>{notification}</span>
          <button
            type="button"
            onClick={() => setNotification('')}
            className="text-emerald-600 hover:text-emerald-900 cursor-pointer"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Project Team Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Total Assigned
            </span>
            <span className="w-2 h-2 rounded-full bg-slate-900" />
          </div>
          <div className="text-xl font-black text-slate-900 mt-1 font-mono">
            {assignedMembers.length} Members
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">Active in {activeProject?.key || 'Project'}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-indigo-200/80 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
              Core Developers
            </span>
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
          </div>
          <div className="text-xl font-black text-indigo-700 mt-1 font-mono">
            {devCount} Assigned
          </div>
          <p className="text-[11px] text-indigo-600 mt-0.5">Feature & defect resolution</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200/80 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
              QA Testers
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div className="text-xl font-black text-emerald-700 mt-1 font-mono">
            {qaCount} Assigned
          </div>
          <p className="text-[11px] text-emerald-600 mt-0.5">Verification & sign-off</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-purple-200/80 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider">
              Project Managers
            </span>
            <span className="w-2 h-2 rounded-full bg-purple-500" />
          </div>
          <div className="text-xl font-black text-purple-700 mt-1 font-mono">
            {pmCount} Leads
          </div>
          <p className="text-[11px] text-purple-600 mt-0.5">Sprint tracking & planning</p>
        </div>
      </div>

      {/* SECTION 1: Currently Assigned Project Members */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Assigned Team Members to {activeProject?.name || 'Project'}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Engineers and QA testers actively assigned to sprint issues for ({activeProject?.key || 'PROJ'})
            </p>
          </div>
          <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
            {assignedMembers.length} Active Developers
          </span>
        </div>

        {loading && assignedMembers.length === 0 ? null : assignedMembers.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 space-y-2">
            <IconTeam className="w-8 h-8 mx-auto text-slate-300 stroke-1" />
            <p className="font-semibold text-slate-600">No developers currently assigned to this project.</p>
            <p className="text-slate-400 max-w-md mx-auto">
              Select available developers from the list below and click <strong>"Add to Project"</strong> to assign them instantly.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-5">Developer / Member</th>
                  <th className="py-3 px-5">Work Email</th>
                  <th className="py-3 px-5">Project Role</th>
                  <th className="py-3 px-5 text-right">Project Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assignedMembers.map((member) => {
                  const roleBadge = ROLE_BADGE[member.role] || ROLE_BADGE.DEVELOPER;
                  const initials = member.name
                    ? member.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                    : 'U';

                  return (
                    <tr key={member.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            user={member}
                            className="w-9 h-9 rounded-xl text-xs font-bold shadow-2xs"
                          />
                          <div>
                            <div className="font-bold text-slate-900">{member.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono">UID #{member.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-slate-600 font-mono text-[11px]">
                        {member.email}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md border ${roleBadge.color}`}
                        >
                          {roleBadge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {canManageTeam && <button
                          type="button"
                          disabled={removingId === member.id}
                          onClick={() => handleRemoveMember(member)}
                          className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-800 text-xs font-bold px-2.5 py-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer disabled:opacity-50"
                          title="Remove from this project"
                        >
                          {removingId === member.id ? (
                            <IconClock className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <IconTrash className="w-3.5 h-3.5" />
                          )}
                          <span>Remove</span>
                        </button>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SECTION 2: Available Workspace Developers (CLICK TO ADD) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
              <span>Available Workspace Developers (Click to Assign)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Click on any developer card or the "+ Add" button to assign them to <strong>{activeProject?.name || 'this project'}</strong> instantly
            </p>
          </div>

          {/* Role Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { id: 'ALL', label: 'All Members' },
              { id: 'DEVELOPER', label: 'Developers' },
              { id: 'QA_TESTER', label: 'QA Testers' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setRoleFilter(f.id)}
                className={`px-3 py-1 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  roleFilter === f.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search bar */}
        <div className="relative max-w-md">
          <IconSearch className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search developers by name or work email…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/60 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <IconClose className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Developer Grid (Click to Add) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-1">
          {filteredAvailableUsers.length === 0 ? (
            <div className="col-span-full py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
              No matching developers found.
            </div>
          ) : (
            filteredAvailableUsers.map((dev) => {
              const isAssigned = assignedMembers.some((m) => m.id === dev.id);
              const isAssigning = assigningId === dev.id;
              const roleBadge = ROLE_BADGE[dev.role] || ROLE_BADGE.DEVELOPER;
              const initials = dev.name
                ? dev.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                : 'U';

              return (
                <div
                  key={dev.id}
                  className={`p-3.5 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3 ${
                    isAssigned
                      ? 'bg-emerald-50/30 border-emerald-200/80'
                      : 'bg-white hover:bg-indigo-50/30 border-slate-200/90 hover:border-indigo-300 shadow-2xs hover:shadow-card'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar
                      user={dev}
                      className="w-10 h-10 rounded-xl text-xs font-bold shadow-2xs"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-slate-900 truncate">{dev.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono truncate">{dev.email}</div>
                      <div className="mt-1">
                        <span
                          className={`inline-block text-[9px] font-bold px-1.5 py-0.2 rounded border ${roleBadge.color}`}
                        >
                          {roleBadge.label}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 1-Click Action Button */}
                  <div className="shrink-0">
                    {isAssigned ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-100/80 text-emerald-800 text-[11px] font-bold border border-emerald-200 shadow-2xs">
                        <IconCheck className="w-3.5 h-3.5" />
                        <span>Assigned</span>
                      </span>
                    ) : canManageTeam ? (
                      <button
                        type="button"
                        disabled={isAssigning}
                        onClick={() => handleAssignDeveloper(dev)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-card shadow-indigo-600/20 transition cursor-pointer disabled:opacity-50"
                        title={`Click to add ${dev.name} to project`}
                      >
                        {isAssigning ? (
                          <>
                            <IconClock className="w-3.5 h-3.5 animate-spin" />
                            <span>Adding…</span>
                          </>
                        ) : (
                          <>
                            <IconPlus className="w-3.5 h-3.5" />
                            <span>Add to Project</span>
                          </>
                        )}
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* SECTION 3: Workspace-wide User Directory (Collapsible for Admin) */}
      {isAdmin && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Workspace User Privileges (Admin Center)</h3>
              <p className="text-xs text-slate-400">Change global workspace roles and permissions across all projects</p>
            </div>
            <button
              type="button"
              onClick={() => setShowGlobalDirectory(!showGlobalDirectory)}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition cursor-pointer"
            >
              {showGlobalDirectory ? 'Hide Directory' : 'Show Full Directory'}
            </button>
          </div>

          {showGlobalDirectory && (
            <div className="pt-2 animate-fade-in">
              <UserManagementTable />
            </div>
          )}
        </div>
      )}

      {/* SECTION 4: Onboard New Developer Modal */}
      {isModalOpen && canManageTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in"
          onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)}
        >
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-7 border border-slate-100 animate-slide-in relative">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-xs">
                  <IconUser className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 leading-tight">Onboard New Team Member</h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">Will be automatically assigned to {activeProject?.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                aria-label="Close modal"
              >
                <IconClose className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewMember} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={newMemberForm.name}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Work Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="dev@sbts.local"
                  value={newMemberForm.email}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, email: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Role in Project
                </label>
                <select
                  value={newMemberForm.role}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, role: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs font-bold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                >
                  <option value="DEVELOPER">Developer (Core Engineer)</option>
                  <option value="QA_TESTER">QA Tester (Verification)</option>
                  <option value="PROJECT_MANAGER">Project Manager (Sprint Lead)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingMember}
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-xl shadow-card shadow-indigo-600/20 transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  {creatingMember ? (
                    <>
                      <IconClock className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating Member…</span>
                    </>
                  ) : (
                    <span>Add Member to Project</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
