import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

export default function AssignTeamPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('project_id') || localStorage.getItem('active_project_id') || 1;
  const projectName = searchParams.get('project_name') || 'Your Project';

  // আগে থেকে থাকা ইউজারদের তালিকা
  const [existingUsers, setExistingUsers] = useState([]);
  const [selectedUserIds, setSelectedUserIds] = useState([]);

  // নতুন ডেভেলপার যোগ করার তালিকা
  const [newMembers, setNewMembers] = useState([
    { name: '', email: '', role: 'DEVELOPER', password: 'password123' },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const token = localStorage.getItem('auth_token');

  // ডাটাবেজ থেকে বিদ্যমান ইউজারদের লোড করা
  useEffect(() => {
    fetch('/api/users', {
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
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

    // শুধুমাত্র পূরণ করা রো-গুলো ফিল্টার করা
    const validNewMembers = newMembers.filter(
      (m) => m.name.trim() !== '' && m.email.trim() !== ''
    );

    try {
      const res = await fetch(`/api/projects/${projectId}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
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

      // সফলভাবে অ্যাসাইন হলে সরাসরি কানবান বোর্ডে নিয়ে যাওয়া
      navigate(`/board?project_id=${projectId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 w-full max-w-2xl p-8">
        {/* Step Indicator */}
        <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
          <span>Step 3 of 3</span>
          <span>•</span>
          <span>Assign Team</span>
        </div>

        <h1 className="text-2xl font-bold text-slate-900">
          Assign Developers to <span className="text-blue-600">{projectName}</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1 mb-6">
          Add new developers or select existing team members. Each assigned member will receive starter tasks on the Kanban board.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleAssignSubmit} className="space-y-6">
          {/* অংশ ১: নতুন ডেভেলপার তৈরি ও অ্যাসাইন */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                Add New Developers / QA Testers
              </label>
              <button
                type="button"
                onClick={handleAddRow}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
              >
                + Add Another Member
              </button>
            </div>

            <div className="space-y-2.5">
              {newMembers.map((member, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-center bg-slate-50/70 p-3 rounded-xl border border-slate-200">
                  <input
                    type="text"
                    placeholder="Developer Name"
                    value={member.name}
                    onChange={(e) => handleMemberChange(index, 'name', e.target.value)}
                    className="col-span-4 px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="email"
                    placeholder="dev@sbts.local"
                    value={member.email}
                    onChange={(e) => handleMemberChange(index, 'email', e.target.value)}
                    className="col-span-4 px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={member.role}
                    onChange={(e) => handleMemberChange(index, 'role', e.target.value)}
                    className="col-span-3 px-2 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  >
                    <option value="DEVELOPER">Developer</option>
                    <option value="QA_TESTER">QA Tester</option>
                  </select>
                  {newMembers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(index)}
                      className="col-span-1 text-red-500 hover:text-red-700 text-xs font-bold text-center cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* অংশ ২: আগে থেকে থাকা ডেভেলপার সিলেক্ট করা */}
          {existingUsers.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
                Or Select Existing Workspace Members
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 border border-slate-200 rounded-xl bg-slate-50/40">
                {existingUsers.map((user) => (
                  <label
                    key={user.id}
                    className="flex items-center gap-2.5 p-2 rounded-lg bg-white hover:bg-blue-50/50 border border-slate-200/70 cursor-pointer text-xs transition"
                  >
                    <input
                      type="checkbox"
                      checked={selectedUserIds.includes(user.id)}
                      onChange={() => toggleExistingUser(user.id)}
                      className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4"
                    />
                    <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-[10px] shrink-0">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium text-slate-800 truncate flex-1">{user.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-semibold shrink-0">
                      {user.role}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* সাবমিট ও স্কিপ বাটন */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate(`/board?project_id=${projectId}`)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition cursor-pointer"
            >
              Skip for now
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl shadow-sm transition-all cursor-pointer"
            >
              {loading ? 'Assigning Team...' : 'Finish & Open Kanban Board →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}