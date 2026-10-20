import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { IconBug, IconClock, IconPlus, IconTrash, IconChevronRight } from '../components/common/Icons';
import { apiUrl } from '../services/api';

export default function AssignTeamPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('project_id') || localStorage.getItem('active_project_id') || 1;
  const projectName = searchParams.get('project_name') || 'Your Project';

  const [existingUsers, setExistingUsers] = useState([]);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [newMembers, setNewMembers] = useState([
    { name: '', email: '', role: 'DEVELOPER', password: 'password123' },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const token = localStorage.getItem('auth_token');

  useEffect(() => {
    fetch(apiUrl('/api/users'), {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((res) => setExistingUsers(res.data || []))
      .catch(() => {});
  }, [token]);

  const handleAddRow = () => {
    setNewMembers([
      ...newMembers,
      { name: '', email: '', role: 'DEVELOPER', password: 'password123' },
    ]);
  };

  const handleRemoveRow = (index) => {
    setNewMembers(newMembers.filter((_, idx) => idx !== index));
  };

  const handleMemberChange = (index, field, value) => {
    const updated = [...newMembers];
    updated[index][field] = value;
    setNewMembers(updated);
  };

  const toggleExistingUser = (id) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const validNewMembers = newMembers.filter(
      (m) => m.name.trim() !== '' && m.email.trim() !== ''
    );

    try {
      const res = await fetch(apiUrl(`/api/projects/${projectId}/members`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          new_members: validNewMembers,
          existing_user_ids: selectedUserIds,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to assign developers.');
      }

      navigate(`/board?project_id=${projectId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-elevated border border-slate-200/90 w-full max-w-2xl p-8 sm:p-10 animate-fade-in">
        {/* Step Indicator */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-700 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-500/20 mb-3">
            <IconBug className="w-6 h-6" />
          </div>
          <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-1">
            <span>Step 3 of 3</span>
            <span>•</span>
            <span>Team Allocation</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Assign Developers to <span className="text-indigo-600">{projectName}</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-lg mx-auto">
            Add new developers or select existing team members. Each assigned member will receive starter tasks on the Kanban board.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleAssignSubmit} className="space-y-6">
          {/* Section 1: Add new members */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Add New Developers / QA Testers
              </label>
              <button
                type="button"
                onClick={handleAddRow}
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition cursor-pointer"
              >
                <IconPlus className="w-3.5 h-3.5" />
                <span>Add Member</span>
              </button>
            </div>

            <div className="space-y-2">
              {newMembers.map((member, index) => (
                <div
                  key={index}
                  className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200/90"
                >
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={member.name}
                    onChange={(e) => handleMemberChange(index, 'name', e.target.value)}
                    className="col-span-4 px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  <input
                    type="email"
                    placeholder="dev@sbts.local"
                    value={member.email}
                    onChange={(e) => handleMemberChange(index, 'email', e.target.value)}
                    className="col-span-4 px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono"
                  />
                  <select
                    value={member.role}
                    onChange={(e) => handleMemberChange(index, 'role', e.target.value)}
                    className="col-span-3 px-2 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-semibold text-slate-700"
                  >
                    <option value="DEVELOPER">Developer</option>
                    <option value="QA_TESTER">QA Tester</option>
                  </select>
                  {newMembers.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(index)}
                      className="col-span-1 text-rose-500 hover:text-rose-700 text-xs font-bold text-center cursor-pointer p-1"
                      title="Remove row"
                    >
                      <IconTrash className="w-4 h-4 mx-auto" />
                    </button>
                  ) : (
                    <div className="col-span-1" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Existing members selector */}
          {existingUsers.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                Or Select Existing Workspace Members
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto p-2 border border-slate-200 rounded-xl bg-slate-50/50">
                {existingUsers.map((user) => (
                  <label
                    key={user.id}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-white hover:bg-indigo-50/40 border border-slate-200/80 cursor-pointer text-xs transition"
                  >
                    <input
                      type="checkbox"
                      checked={selectedUserIds.includes(user.id)}
                      onChange={() => toggleExistingUser(user.id)}
                      className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                    />
                    <div className="h-6 w-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-[10px] shrink-0">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-bold text-slate-800 truncate flex-1">{user.name}</span>
                    <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded font-semibold shrink-0">
                      {user.role}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Bottom actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate(`/board?project_id=${projectId}`)}
              className="text-xs font-semibold text-slate-400 hover:text-slate-700 transition cursor-pointer"
            >
              Skip for now
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-card shadow-indigo-600/25 transition cursor-pointer inline-flex items-center gap-1.5"
            >
              {loading ? (
                <>
                  <IconClock className="w-3.5 h-3.5 animate-spin" />
                  <span>Assigning Team…</span>
                </>
              ) : (
                <>
                  <span>Finish & Open Kanban Board</span>
                  <IconChevronRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}