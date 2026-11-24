import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { api, apiUrl, getToken, resolveAvatarUrl } from '../services/api';
import { appCache } from '../services/cache';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import UserAvatar from '../components/common/UserAvatar';
import {
  IconUser,
  IconCamera,
  IconTrash,
  IconCheck,
  IconClose,
  IconShield,
  IconClock,
  IconAlertTriangle,
} from '../components/common/Icons';

const ROLE_BADGE = {
  ADMIN: { label: 'Administrator', color: 'bg-slate-900 text-white border-slate-800' },
  PROJECT_MANAGER: { label: 'Project Manager', color: 'bg-purple-100 text-purple-700 border-purple-200' },
  DEVELOPER: { label: 'Developer', color: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
  QA_TESTER: { label: 'QA Tester', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
};

const getPersistedProfileStats = (userId) => {
  if (!userId) return null;
  const mem = appCache.get(`profile_stats_${userId}`);
  if (mem) return mem;
  try {
    const raw = localStorage.getItem(`sbts_profile_stats_${userId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed) {
        appCache.set(`profile_stats_${userId}`, parsed);
        return parsed;
      }
    }
  } catch {}
  return null;
};

const setPersistedProfileStats = (userId, stats) => {
  if (!userId || !stats) return;
  appCache.set(`profile_stats_${userId}`, stats, 60000);
  try {
    localStorage.setItem(`sbts_profile_stats_${userId}`, JSON.stringify(stats));
  } catch {}
};

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
  });

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });

  const [avatarPreview, setAvatarPreview] = useState(user?.avatar_url || null);
  const [imageError, setImageError] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [toast, setToast] = useState({ type: '', message: '' });
  const [stats, setStats] = useState(() => {
    const cached = getPersistedProfileStats(user?.id);
    return cached || { projects_count: user?.projects_count ?? 0, created_at: user?.created_at ?? '' };
  });

  // Sync state if user changes in context
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name || '',
        phone: user.phone || '',
        bio: user.bio || '',
      }));
      setAvatarPreview(user.avatar_url || null);
      setImageError(false);
      const cached = getPersistedProfileStats(user.id);
      if (cached) {
        setStats(cached);
      } else if (user.projects_count !== undefined || user.created_at) {
        setStats({
          projects_count: user.projects_count ?? 0,
          created_at: user.created_at ?? '',
        });
      }
    }
  }, [user]);

  // Load detailed profile stats from backend
  useEffect(() => {
    api('/profile')
      .then((res) => {
        if (res?.data) {
          const newStats = {
            projects_count: res.data.projects_count ?? 0,
            created_at: res.data.created_at ?? '',
          };
          setStats(newStats);
          if (user?.id) {
            setPersistedProfileStats(user.id, newStats);
          }
          if (res.data.avatar_url !== undefined) {
            setAvatarPreview(res.data.avatar_url);
          }
          setFormData({
            name: res.data.name || '',
            phone: res.data.phone || '',
            bio: res.data.bio || '',
          });
          updateUser(res.data);
        }
      })
      .catch((err) => {
        console.error('Failed to load profile details:', err);
      });
  }, [updateUser, user?.id]);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast({ type: '', message: '' }), 4000);
  };

  // Avatar file upload handler
  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showToast('error', 'Image size must be less than 10 MB.');
      return;
    }

    // Instant local preview
    const localUrl = URL.createObjectURL(file);
    setAvatarPreview(localUrl);
    setImageError(false);
    setUploadingAvatar(true);

    try {
      const data = new FormData();
      data.append('avatar', file);

      const payload = await api('/profile/avatar', {
        method: 'POST',
        body: data,
      });

      if (!payload || !payload.avatar_url) {
        throw new Error(payload?.message || 'Failed to upload profile picture.');
      }

      setAvatarPreview(payload.avatar_url);
      updateUser(payload.data);
      window.dispatchEvent(new Event('sbts:auth-change'));
      showToast('success', 'Profile photo updated successfully!');
    } catch (err) {
      console.error('Avatar upload failed:', err);
      setAvatarPreview(user?.avatar_url || null);
      showToast('error', err.message || 'Error uploading photo.');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Remove avatar handler
  const handleRemoveAvatar = async () => {
    if (!window.confirm('Are you sure you want to remove your profile picture?')) return;

    setUploadingAvatar(true);
    try {
      const res = await api('/profile/avatar', { method: 'DELETE' });
      setAvatarPreview(null);
      updateUser(res.data);
      showToast('success', 'Profile picture removed.');
    } catch (err) {
      showToast('error', err.message || 'Failed to remove picture.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Save profile info handler
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast('error', 'Name cannot be empty.');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await api('/profile', {
        method: 'PUT',
        body: JSON.stringify(formData),
      });

      updateUser(res.data);
      showToast('success', 'Profile information updated successfully!');
    } catch (err) {
      showToast('error', err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  // Update password handler
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passwordData.new_password.length < 6) {
      showToast('error', 'New password must be at least 6 characters.');
      return;
    }
    if (passwordData.new_password !== passwordData.new_password_confirmation) {
      showToast('error', 'New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await api('/profile/password', {
        method: 'PUT',
        body: JSON.stringify({
          current_password: passwordData.current_password,
          new_password: passwordData.new_password,
          new_password_confirmation: passwordData.new_password_confirmation,
        }),
      });

      setPasswordData({
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
      });
      showToast('success', 'Password changed successfully!');
    } catch (err) {
      showToast('error', err.message || 'Could not update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const roleKey = typeof user?.role === 'string' ? user.role : user?.role?.value || 'DEVELOPER';
  const roleBadge = ROLE_BADGE[roleKey] || ROLE_BADGE.DEVELOPER;
  const resolvedAvatar = resolveAvatarUrl(avatarPreview);
  const initials = (user?.name || 'User')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 animate-fade-in">
      <WorkspaceHeader
        title="My Profile & Settings"
        subtitle="Manage your personal identity, avatar photo, role credentials, and account security"
      />

      {/* Toast Alert */}
      {toast.message && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between shadow-2xs transition-all ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' ? (
              <IconCheck className="w-4 h-4 text-emerald-600" />
            ) : (
              <IconAlertTriangle className="w-4 h-4 text-rose-600" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast({ type: '', message: '' })}
            className="text-slate-400 hover:text-slate-700"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Avatar & Summary Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 flex flex-col items-center text-center">
            {/* Avatar Photo Frame with Upload Badge */}
            <div className="relative group mb-4">
              <div className="w-28 h-28 rounded-2xl overflow-hidden ring-4 ring-indigo-50 shadow-md flex items-center justify-center">
                <UserAvatar
                  avatarUrl={avatarPreview}
                  name={user?.name}
                  className="w-full h-full rounded-2xl text-3xl font-black"
                />
              </div>

              {/* Upload Overlay Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                title="Upload new photo"
                className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/30 flex items-center justify-center transition hover:scale-105 cursor-pointer disabled:opacity-50"
              >
                {uploadingAvatar ? (
                  <IconClock className="w-4 h-4 animate-spin" />
                ) : (
                  <IconCamera className="w-4 h-4" />
                )}
              </button>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarChange}
              accept="image/png,image/jpeg,image/jpg,image/webp"
              className="hidden"
            />

            <h3 className="text-base font-extrabold text-slate-900 leading-tight">
              {user?.name || 'Workspace User'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>

            <div className="mt-3">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${roleBadge.color}`}
              >
                <IconShield className="w-3 h-3" />
                <span>{roleBadge.label}</span>
              </span>
            </div>

            {/* Quick Actions */}
            <div className="w-full pt-5 mt-5 border-t border-slate-100 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition cursor-pointer"
              >
                <IconCamera className="w-3.5 h-3.5" />
                <span>Change Photo</span>
              </button>

              {avatarPreview && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  disabled={uploadingAvatar}
                  title="Remove picture"
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                >
                  <IconTrash className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-5 space-y-3.5 text-xs">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Workspace Membership
            </h4>

            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <span className="text-slate-500">Assigned Projects</span>
              <span className="font-mono font-bold text-slate-900">
                {stats.projects_count} Projects
              </span>
            </div>

            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <span className="text-slate-500">Security Clearance</span>
              <span className="font-semibold text-indigo-600 font-mono">
                {roleKey}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500">Status</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Active Session
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Profile Edit Form & Password */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information Form */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-sm font-extrabold text-slate-900">
                Personal Information
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Update your display name, contact phone, and professional bio
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="Your name"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full px-3.5 py-2 text-xs bg-slate-100/80 border border-slate-200 text-slate-500 rounded-xl cursor-not-allowed"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Email address is tied to workspace authentication.
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+880 1700-000000"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Assigned Workspace Role
                  </label>
                  <div className="px-3.5 py-2 text-xs bg-slate-100/80 border border-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-between">
                    <span>{roleBadge.label}</span>
                    <span className="text-[10px] text-slate-400 font-normal">Managed by Admin</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  About & Biography
                </label>
                <textarea
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Share a short bio or your tech specialization in the team..."
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl outline-none transition resize-none"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-card shadow-indigo-600/20 transition cursor-pointer disabled:opacity-50"
                >
                  {savingProfile ? (
                    <>
                      <IconClock className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <IconCheck className="w-3.5 h-3.5" />
                      <span>Save Profile Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Security & Password Change */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-sm font-extrabold text-slate-900">
                Change Password
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Ensure your account is using a secure, confidential password
              </p>
            </div>

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  value={passwordData.current_password}
                  onChange={(e) =>
                    setPasswordData({ ...passwordData, current_password: e.target.value })
                  }
                  required
                  placeholder="Enter current password"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl outline-none transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.new_password}
                    onChange={(e) =>
                      setPasswordData({ ...passwordData, new_password: e.target.value })
                    }
                    required
                    placeholder="At least 6 characters"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.new_password_confirmation}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        new_password_confirmation: e.target.value,
                      })
                    }
                    required
                    placeholder="Repeat new password"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl outline-none transition"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer disabled:opacity-50"
                >
                  {savingPassword ? (
                    <>
                      <IconClock className="w-3.5 h-3.5 animate-spin" />
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <>
                      <IconShield className="w-3.5 h-3.5" />
                      <span>Update Password</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

