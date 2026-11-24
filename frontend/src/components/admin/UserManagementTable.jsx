import React, { useState, useEffect } from 'react';
import { fetchAdminUsers, updateUserRole, deleteUser } from '../../services/analyticsService';
import { appCache } from '../../services/cache';
import { IconClock, IconTrash, IconUser, IconShield } from '../common/Icons';

const AVAILABLE_ROLES = [
  { value: 'PROJECT_MANAGER', label: 'Project Manager' },
  { value: 'DEVELOPER', label: 'Developer' },
  { value: 'QA_TESTER', label: 'QA Tester' },
  { value: 'ADMIN', label: 'Workspace Admin' },
];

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

const getPersistedAdminUsers = () => {
  const mem = appCache.get('admin_users');
  if (Array.isArray(mem) && mem.length > 0) return mem;
  try {
    const raw = localStorage.getItem('sbts_admin_users');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        appCache.set('admin_users', parsed);
        return parsed;
      }
    }
  } catch {}
  return [];
};

const setPersistedAdminUsers = (users) => {
  if (!Array.isArray(users)) return;
  appCache.set('admin_users', users, 60000);
  try {
    localStorage.setItem('sbts_admin_users', JSON.stringify(users));
  } catch {}
};

export default function UserManagementTable() {
  const cached = getPersistedAdminUsers();
  const [users, setUsers] = useState(() => cached);
  const [loading, setLoading] = useState(() => cached.length === 0);
  const [updatingId, setUpdatingId] = useState(null);

  const loadUsers = async (isBackground = false) => {
    try {
      if (!isBackground && getPersistedAdminUsers().length === 0) {
        setLoading(true);
      }
      const res = await fetchAdminUsers();
      const list = res.data || [];
      setUsers(list);
      setPersistedAdminUsers(list);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(getPersistedAdminUsers().length > 0);
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      setUpdatingId(userId);
      await updateUserRole(userId, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      alert(`Could not update user role: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to remove ${userName} from the workspace?`)) {
      return;
    }
    try {
      await deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (err) {
      alert(`Could not remove user: ${err.message}`);
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-12 rounded-2xl border border-slate-200/90 shadow-card text-center text-xs text-slate-500">
        <IconClock className="w-6 h-6 mx-auto text-indigo-600 animate-spin mb-2" />
        <span className="font-semibold text-slate-700">Loading team member roster...</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Workspace User Directory</h3>
          <p className="text-xs text-slate-400">Manage member privileges, access scope, and role permissions</p>
        </div>
        <span className="text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 px-3 py-1 rounded-full">
          {users.length} Active Members
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
            <tr>
              <th className="py-3 px-5">Team Member</th>
              <th className="py-3 px-5">Work Email</th>
              <th className="py-3 px-5">Assigned Role</th>
              <th className="py-3 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => {
              const initials = user.name
                ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                : 'U';

              return (
                <tr key={user.id} className="hover:bg-indigo-50/20 transition-colors">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${getAvatarGradient(
                          user.name
                        )} text-white flex items-center justify-center font-bold text-xs shadow-2xs shrink-0`}
                      >
                        {initials}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{user.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">UID #{user.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 text-slate-600 font-mono text-[11px]">
                    {user.email}
                  </td>
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-2">
                      <select
                        value={user.role}
                        disabled={updatingId === user.id}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className="text-xs font-bold border border-slate-200 rounded-xl px-3 py-1.5 bg-white hover:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer disabled:opacity-50 transition"
                      >
                        {AVAILABLE_ROLES.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                      {updatingId === user.id && (
                        <IconClock className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    {user.id !== 1 ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(user.id, user.name)}
                        className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-800 text-xs font-bold px-2.5 py-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                      >
                        <IconTrash className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    ) : (
                      <span className="text-[11px] font-bold text-slate-400 px-2.5 py-1">Owner</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
