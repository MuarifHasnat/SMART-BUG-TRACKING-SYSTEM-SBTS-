import React from 'react';
import { Link } from 'react-router-dom';
import WorkspaceHeader from '../components/common/WorkspaceHeader';
import UserManagementTable from '../components/admin/UserManagementTable';

export default function TeamPage() {
  return (
    <div className="p-6 md:p-8 bg-slate-50 min-h-screen">
      <WorkspaceHeader
        title="Workspace Team Management"
        subtitle="Manage engineers, testers, permissions and role-based assignments"
        action={
          <div className="flex items-center gap-2">
            <Link
              to="/onboarding/team"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
            >
              <span>+</span>
              <span>Assign New Developers</span>
            </Link>
          </div>
        }
      />

      <div className="max-w-5xl">
        <UserManagementTable />
      </div>
    </div>
  );
}
