import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useProject } from '../../context/ProjectContext';
import { resolveAvatarUrl } from '../../services/api';
import NotificationDropdown from '../common/NotificationDropdown';
import UserAvatar from '../common/UserAvatar';
import ProjectSwitcher from '../common/ProjectSwitcher';
import CreateProjectModal from '../project/CreateProjectModal';
import {
  IconDashboard,
  IconKanban,
  IconIssues,
  IconAnalytics,
  IconSprint,
  IconTeam,
  IconSearch,
  IconPlus,
  IconMenu,
  IconClose,
  IconLogout,
  IconChevronRight,
  IconBug,
  IconShield,
  IconUser,
} from '../common/Icons';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: IconDashboard },
  { path: '/board', label: 'Kanban Board', icon: IconKanban },
  { path: '/issues', label: 'All Issues', icon: IconIssues },
  { path: '/analytics', label: 'Sprint Analytics', icon: IconAnalytics },
  { path: '/sprint', label: 'Sprint Planning', icon: IconSprint },
  { path: '/team', label: 'Team & Roles', icon: IconTeam },
  { path: '/profile', label: 'My Profile', icon: IconUser },
];

const ROLE_BADGE = {
  ADMIN: { label: 'Admin', color: 'bg-slate-900 text-white border-slate-800' },
  PROJECT_MANAGER: { label: 'PM', color: 'bg-purple-100 text-purple-700 border-purple-200' },
  DEVELOPER: { label: 'Dev', color: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
  QA_TESTER: { label: 'QA', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
};

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const { projects, setActiveProjectId } = useProject();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [assignedProjectsOpen, setAssignedProjectsOpen] = useState(false);
  const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] = useState(false);

  const handleLogout = async () => {
    try {
      if (logout) await logout();
    } catch (e) {
      /* ignore */
    } finally {
      localStorage.removeItem('sbts_token');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('token');
      localStorage.removeItem('auth_user');
      navigate('/login');
    }
  };

  const role = typeof user?.role === 'string' ? user.role : (user?.role?.value || 'DEVELOPER');
  const canCreateProject = ['ADMIN', 'PROJECT_MANAGER'].includes(role);
  const roleInfo = ROLE_BADGE[role] || {
    label: typeof role === 'string' ? role.replace('_', ' ') : 'User',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const initials = typeof user?.name === 'string' && user.name.trim()
    ? user.name.split(' ').filter(Boolean).map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  const [avatarError, setAvatarError] = useState(false);
  const resolvedAvatar = resolveAvatarUrl(user?.avatar_url);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 font-sans">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar (Desktop & Mobile) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-slate-200/90 shadow-subtle transition-all duration-200 lg:static lg:translate-x-0 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100">
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-700 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <IconBug className="w-5 h-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold text-slate-900 tracking-tight text-sm leading-tight">
                  SBTS <span className="text-indigo-600 font-bold">Pro</span>
                </span>
                <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                  Bug Tracking
                </span>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-1 text-slate-400 hover:text-slate-600 lg:hidden cursor-pointer"
          >
            <IconClose className="w-5 h-5" />
          </button>
        </div>

        {/* Project Switcher in Sidebar (Visible for ALL Workspace Members) */}
        {!sidebarCollapsed && (
          <div className="mx-3 my-3">
            <ProjectSwitcher
              variant="sidebar"
              onOpenCreateModal={() => setIsCreateProjectModalOpen(true)}
              onProjectSelected={() => setMobileMenuOpen(false)}
            />
          </div>
        )}

        {/* Create Project Button (Above Dashboard in Sidebar) */}
        {canCreateProject && (
          <div className="mx-3 mb-3">
            {!sidebarCollapsed ? (
              <button
                type="button"
                onClick={() => {
                  setIsCreateProjectModalOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs shadow-indigo-600/20 transition cursor-pointer group"
                title="Create New Project"
              >
                <IconPlus className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                <span>Create Project</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsCreateProjectModalOpen(true)}
                className="w-9 h-9 mx-auto flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
                title="Create New Project"
              >
                <IconPlus className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            {!sidebarCollapsed ? 'Core Workspace' : '•••'}
          </div>
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path || (item.path === '/sprint' && location.pathname === '/sprint-planning');
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-700'
                  }`}
                />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </div>

        {/* Sprint Milestone Card */}
        {!sidebarCollapsed && (
          <div className="p-3 mx-3 mb-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <span className="font-bold text-slate-700">Sprint 1 Status</span>
              <span className="text-[10px] font-bold text-indigo-600">Active</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
              <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: '68%' }}></div>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 mt-1.5">
              <span>Sprint Scope</span>
              <span>100% committed</span>
            </div>
          </div>
        )}

        {/* User Profile & Logout Footer */}
        <div className="p-3 border-t border-slate-200/80 bg-slate-50/50 flex items-center justify-between gap-2">
          <Link
            to="/profile"
            className="flex items-center gap-2.5 min-w-0 hover:opacity-85 transition group"
            title="View Profile"
          >
            <UserAvatar
              user={user}
              className="w-9 h-9 rounded-xl text-xs font-bold shadow-xs shrink-0 object-cover"
            />
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate leading-tight group-hover:text-indigo-600 transition-colors">
                  {user?.name || 'Workspace User'}
                </p>
                <span
                  className={`inline-block text-[10px] font-bold px-1.5 py-0.5 mt-0.5 rounded border ${roleInfo.color}`}
                >
                  {roleInfo.label}
                </span>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out of SBTS"
            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer shrink-0"
          >
            <IconLogout className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Workspace Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200/90 px-4 md:px-6 flex items-center justify-between gap-4 z-30 shrink-0">
          {/* Left: Mobile hamburger */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl lg:hidden cursor-pointer"
            >
              <IconMenu className="w-5 h-5" />
            </button>
          </div>

          {/* Right: Quick actions & notification */}
          <div className="flex items-center gap-2.5">
            {/* Real-time Notification Dropdown */}
            <NotificationDropdown />

            {/* User Profile Avatar Link */}
            <Link
              to="/profile"
              title={`${user?.name || 'User'} - My Profile`}
              className="flex items-center gap-2 pl-2 border-l border-slate-200 hover:opacity-85 transition shrink-0"
            >
              <UserAvatar
                user={user}
                className="w-8 h-8 rounded-xl text-xs font-bold ring-2 ring-indigo-50 shadow-2xs"
              />
            </Link>
          </div>
        </header>

        {/* Scrollable Page View Body */}
        <main className="flex-1 overflow-y-auto bg-slate-50">
          {children || <Outlet />}
        </main>
      </div>

      {/* Global Create Project Modal */}
      <CreateProjectModal
        isOpen={isCreateProjectModalOpen}
        onClose={() => setIsCreateProjectModalOpen(false)}
      />
    </div>
  );
}
