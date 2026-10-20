import React from 'react';
import { Link } from 'react-router-dom';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import UserManagementTable from '../components/admin/UserManagementTable';
import { IconPlus, IconTeam, IconUser, IconShield } from '../components/common/Icons';

export default function TeamPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6">
      <WorkspaceHeader
        title="Workspace Team & Access Control"
        subtitle="Manage engineers, QA testers, permissions, and role-based assignments across sprint projects"
        action={
          <div className="flex items-center gap-2">
            <Link
              to="/onboarding/team"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-card shadow-indigo-600/20 transition cursor-pointer"
            >
              <IconPlus className="w-3.5 h-3.5" />
              <span>Assign New Members</span>
            </Link>
          </div>
        }
      />

      {/* Role Summary Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Workspace Admins
            </span>
            <span className="w-2 h-2 rounded-full bg-slate-900" />
          </div>
          <div className="text-xl font-black text-slate-900 mt-1 font-mono">1 Lead</div>
          <p className="text-[11px] text-slate-400 mt-0.5">Full governance rights</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-purple-200/80 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider">
              Project Managers
            </span>
            <span className="w-2 h-2 rounded-full bg-purple-500" />
          </div>
          <div className="text-xl font-black text-purple-700 mt-1 font-mono">Sprint Leads</div>
          <p className="text-[11px] text-purple-600 mt-0.5">Milestone planning & triage</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-indigo-200/80 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
              Core Engineers
            </span>
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
          </div>
          <div className="text-xl font-black text-indigo-700 mt-1 font-mono">Active Devs</div>
          <p className="text-[11px] text-indigo-600 mt-0.5">Issue resolution & commits</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200/80 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
              QA Testers
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div className="text-xl font-black text-emerald-700 mt-1 font-mono">Verification</div>
          <p className="text-[11px] text-emerald-600 mt-0.5">Bug sign-off & ticket closure</p>
        </div>
      </div>

      <div className="max-w-6xl">
        <UserManagementTable />
      </div>
    </div>
  );
}
