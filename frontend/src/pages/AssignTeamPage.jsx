import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useProject } from '../context/ProjectContext';
import {
  IconBug,
  IconClock,
  IconPlus,
  IconTrash,
  IconChevronRight,
  IconArrowLeft,
  IconCheck,
  IconUser,
  IconTeam,
} from '../components/common/Icons';
import { api, getToken } from '../services/api';

export default function AssignTeamPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setActiveProjectId, refreshProjects } = useProject();

  const projectId = searchParams.get('project_id') || localStorage.getItem('active_project_id') || 1;
  const initialProjectName = searchParams.get('project_name') || 'Your Project';

  const [projectName, setProjectName] = useState(initialProjectName);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [alreadyAssignedIds, setAlreadyAssignedIds] = useState([]);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [newMembers, setNewMembers] = useState([
    { name: '', email: '', role: 'DEVELOPER', password: 'password123' },
  ]);

  const [loading, setLoading] = useState(false);
  const [fetchingTeam, setFetchingTeam] = useState(true);
  const [error, setError] = useState('');

  const token = getToken();

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  // Load project details and available workspace users
  useEffect(() => {
    if (!projectId || !token) return;

    setFetchingTeam(true);
    api(`/projects/${projectId}/members`)
      .then((res) => {
        if (res.project?.name) {
          setProjectName(res.project.name);
        }
        const assigned = (res.members || []).map((m) => m.id);
        setAlreadyAssignedIds(assigned);

        // Filter developers and QA testers from workspace
        const users = res.available_users || [];
        setAvailableUsers(users);

        // Auto-select developers if any exist and none already assigned
        const unassignedDevs = users.filter(
          (u) => !assigned.includes(u.id) && (u.role === 'DEVELOPER' || u.role === 'QA_TESTER')
        );
        if (unassignedDevs.length > 0) {
          setSelectedUserIds(unassignedDevs.slice(0, 3).map((u) => u.id));
        }
      })
      .catch((err) => {
        console.warn('Could not load team members from API:', err);
      })
      .finally(() => {
        setFetchingTeam(false);
      });
  }, [projectId, token]);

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

  const selectAllDevelopers = () => {
    const devAndQaIds = availableUsers
      .filter((u) => u.role === 'DEVELOPER' || u.role === 'QA_TESTER')
      .map((u) => u.id);
    setSelectedUserIds(Array.from(new Set([...selectedUserIds, ...devAndQaIds])));
  };

  const clearSelection = () => {
    setSelectedUserIds([]);
  };

  const handleSkip = () => {
    localStorage.setItem('active_project_id', projectId);
    if (setActiveProjectId) setActiveProjectId(Number(projectId));
    if (refreshProjects) refreshProjects();
    navigate(`/dashboard?project_id=${projectId}`);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Sanitize and auto-generate fallback emails if name is given without email
    const formattedNewMembers = newMembers
      .filter((m) => m.name && m.name.trim() !== '')
      .map((m) => {
        const cleanName = m.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        const fallbackEmail = `${cleanName || 'dev'}_${Math.floor(100 + Math.random() * 900)}@sbts.local`;
        return {
          name: m.name.trim(),
          email: m.email && m.email.trim() !== '' ? m.email.trim() : fallbackEmail,
          role: m.role || 'DEVELOPER',
          password: m.password || 'password123',
        };
      });

    // Validate that at least one member is selected or added
    if (formattedNewMembers.length === 0 && selectedUserIds.length === 0) {
      setError(
        '⚠️ Please select at least one workspace developer/tester below, or add a new team member. (You can also click "Skip for now" if you wish to assign later).'
      );
      return;
    }

    setLoading(true);

    try {
      await api(`/projects/${projectId}/members`, {
        method: 'POST',
        body: JSON.stringify({
          new_members: formattedNewMembers,
          existing_user_ids: selectedUserIds,
          create_starter_tasks: true,
        }),
      });

      localStorage.setItem('active_project_id', projectId);
      if (setActiveProjectId) setActiveProjectId(Number(projectId));
      if (refreshProjects) await refreshProjects();

      navigate(`/dashboard?project_id=${projectId}`);
    } catch (err) {
      setError(err.message || 'Failed to assign developers to project.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-elevated border border-slate-200/90 w-full max-w-2xl p-6 sm:p-10 animate-fade-in">
        {/* Back Button */}
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600 transition cursor-pointer"
          >
            <IconArrowLeft className="w-4 h-4" />
            <span>Skip to Dashboard</span>
          </button>
        </div>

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
            Select workspace developers or add new team members. Each assigned developer will receive an onboarding task card on the Kanban board.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold animate-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleAssignSubmit} className="space-y-6">
          {/* Section 1: Quick select from existing workspace members */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <IconTeam className="w-4 h-4 text-indigo-600" />
                <span>Select Workspace Developers & QA Testers</span>
                <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                  {selectedUserIds.length} Selected
                </span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selectAllDevelopers}
                  className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 transition cursor-pointer"
                >
                  Select All
                </button>
                {selectedUserIds.length > 0 && (
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 transition cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {fetchingTeam ? (
              <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl flex items-center justify-center gap-2">
                <IconClock className="w-4 h-4 animate-spin text-indigo-600" />
                <span>Loading workspace members…</span>
              </div>
            ) : availableUsers.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto p-2 border border-slate-200 rounded-2xl bg-slate-50/60 custom-scrollbar">
                {availableUsers.map((user) => {
                  const isAlreadyIn = alreadyAssignedIds.includes(user.id);
                  const isSelected = selectedUserIds.includes(user.id);

                  return (
                    <div
                      key={user.id}
                      onClick={() => !isAlreadyIn && toggleExistingUser(user.id)}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs transition select-none ${
                        isAlreadyIn
                          ? 'bg-emerald-50/60 border-emerald-200 text-emerald-800 cursor-default opacity-85'
                          : isSelected
                          ? 'bg-indigo-50/90 border-indigo-300 shadow-sm ring-1 ring-indigo-500/20 cursor-pointer'
                          : 'bg-white border-slate-200 hover:border-indigo-200 hover:bg-slate-50 cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isAlreadyIn || isSelected}
                        disabled={isAlreadyIn}
                        onChange={() => toggleExistingUser(user.id)}
                        className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4 pointer-events-none"
                      />
                      <div
                        className={`h-7 w-7 rounded-lg font-bold flex items-center justify-center text-[11px] shrink-0 ${
                          isAlreadyIn
                            ? 'bg-emerald-100 text-emerald-800'
                            : isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-slate-900 truncate">{user.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono truncate">{user.email}</div>
                      </div>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 ${
                          user.role === 'DEVELOPER'
                            ? 'bg-indigo-100 text-indigo-700'
                            : user.role === 'QA_TESTER'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-purple-100 text-purple-700'
                        }`}
                      >
                        {isAlreadyIn ? '✓ Assigned' : user.role === 'DEVELOPER' ? 'Dev' : user.role === 'QA_TESTER' ? 'QA' : 'PM'}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 text-center text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl">
                No existing developers in workspace yet. Add a new developer below!
              </div>
            )}
          </div>

          {/* Section 2: Add new team members */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <IconUser className="w-4 h-4 text-indigo-600" />
                <span>Or Create & Assign New Developers / QA</span>
              </label>
              <button
                type="button"
                onClick={handleAddRow}
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition cursor-pointer"
              >
                <IconPlus className="w-3.5 h-3.5" />
                <span>Add Row</span>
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
                    placeholder="Full Name (e.g. Asif Ahmed)"
                    value={member.name}
                    onChange={(e) => handleMemberChange(index, 'name', e.target.value)}
                    className="col-span-5 px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  <input
                    type="text"
                    placeholder="Email (optional, auto-generated)"
                    value={member.email}
                    onChange={(e) => handleMemberChange(index, 'email', e.target.value)}
                    className="col-span-4 px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono"
                  />
                  <select
                    value={member.role}
                    onChange={(e) => handleMemberChange(index, 'role', e.target.value)}
                    className="col-span-2 px-2 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-semibold text-slate-700"
                  >
                    <option value="DEVELOPER">Dev</option>
                    <option value="QA_TESTER">QA</option>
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

          {/* Bottom actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={handleSkip}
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
                  <span>Assigning & Generating Board…</span>
                </>
              ) : (
                <>
                  <IconCheck className="w-3.5 h-3.5" />
                  <span>Assign Team & Open Kanban Board</span>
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
